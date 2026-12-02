// AUREV FASHION — JSON API (used by the Next.js frontend)
// Exposes products, categories, orders over JSON. Backend work stays here.
const express = require('express');
const router = express.Router();
const db = require('../db');
const orders = require('../orders');

// Stable numeric id from slug (frontend cart uses a numeric productId)
function numericId(slug) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return (h % 900000) + 100000;
}

// Human-readable status for the storefront (internal DB value -> display)
const STATUS_DISPLAY = {
  pending: 'Pending Confirmation',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
function displayStatus(s) { return STATUS_DISPLAY[s] || s; }

// Map internal product -> frontend shape
function toProduct(p) {
  return {
    id: numericId(p.slug),
    slug: p.slug,
    name: p.name,
    image: p.image,
    sizes: p.sizes,
    colors: p.colors,
    gender: p.gender || 'unisex',
    featured: p.featured,
    availability: p.availability,
    description: p.description || '',
    details: p.details || [],
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
    collection: p.collection || null,
  };
}

function withCategory(products) {
  const cats = db.getCategories();
  const bySlug = new Map(cats.map((c) => [c.slug, c]));
  return products.map((p) => ({ ...p, category: bySlug.get(p.collection) ? { name: bySlug.get(p.collection).name, slug: bySlug.get(p.collection).slug } : null }));
}

// ---------- Categories ----------
router.get('/categories', (req, res) => {
  const cats = db.getCategories();
  res.json({ ok: true, categories: cats.map((c) => ({ id: c.slug, name: c.name, slug: c.slug, tagline: c.description, sortOrder: c.sort_order })) });
});

// ---------- Products ----------
router.get('/products', (req, res) => {
  const { collection, category, q, limit, featured } = req.query;
  const all = withCategory(db.getProducts({ search: q || undefined }));

  let list = all;
  const slug = collection || category;
  if (slug && slug !== 'all') {
    list = list.filter((p) => p.collection === slug);
  }
  if (featured === '1' || featured === 'true') {
    list = list.filter((p) => p.featured);
  }
  // sort: featured first, then by base name + number
  list = list.sort((a, b) => (b.featured - a.featured) || a.name.localeCompare(b.name));
  if (limit) list = list.slice(0, parseInt(limit, 10));

  res.json({ ok: true, count: list.length, products: list.map(toProduct) });
});

router.get('/products/:slug', (req, res) => {
  const p = db.getProductBySlug(req.params.slug);
  if (!p) return res.status(404).json({ ok: false, error: 'Product not found' });
  const enriched = withCategory([p])[0];
  const related = withCategory(
    db.getProducts({ category: enriched.collection }).filter((x) => x.slug !== p.slug)
  ).slice(0, 4);
  res.json({ ok: true, product: toProduct(enriched), related: related.map(toProduct) });
});

// ---------- Orders ----------
router.post('/orders', (req, res) => {
  const b = req.body || {};
  const { customerName, phone, address, city, notes, whatsapp, paymentMethod, items } = b;

  const errors = {};
  if (!customerName || customerName.trim().length < 3) errors.customerName = 'Customer name is required.';
  if (!phone || phone.replace(/\D/g, '').length < 10) errors.phone = 'A valid phone number is required.';
  if (!address || address.trim().length < 8) errors.address = 'Delivery address is required.';
  if (!city || city.trim().length < 2) errors.city = 'City is required.';
  if (!Array.isArray(items) || items.length === 0) errors.items = 'Your cart is empty.';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, error: Object.values(errors)[0], errors });

  const method = paymentMethod === 'advance' ? 'advance' : 'cod';
  const orderId = orders.generateOrderId();
  const order = db.createOrder({
    order_id: orderId,
    customer_name: customerName.trim(),
    mobile: phone.trim(),
    whatsapp: (whatsapp || phone || '').trim(),
    address: address.trim(),
    city: city.trim(),
    postal_code: '',
    instructions: (notes || '').trim(),
    payment_method: method,
    status: 'pending',
    items: items.map((i) => ({
      id: i.productId ?? null,
      slug: i.productSlug || i.slug || null,
      name: i.productName || i.name || 'AUREV Piece',
      image: i.image || null,
      size: i.size || 'M',
      color: i.color || 'Midnight Black',
      quantity: Math.max(1, Math.min(99, Number(i.quantity) || 1)),
    })),
  });

  const { url, text } = orders.buildWhatsAppLink(order);
  res.json({
    ok: true,
    orderNumber: order.order_id,
    whatsapp: url,
    receipt: text,
    order,
  });
});

router.get('/orders', (req, res) => {
  const list = db.getOrders().slice(0, parseInt(req.query.limit, 10) || 50).map((o, idx) => ({
    id: o.id,
    orderNumber: o.order_id,
    customerName: o.customer_name,
    phone: o.mobile,
    city: o.city,
    paymentMethod: o.payment_method,
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
    status: displayStatus(o.status),
    createdAt: new Date(o.created_at + 'Z').toISOString(),
  }));
  res.json({ ok: true, orders: list });
});

router.get('/orders/:orderNumber', (req, res) => {
  const order = db.getOrderByOrderId(req.params.orderNumber);
  if (!order) return res.status(404).json({ ok: false, error: 'Order not found' });
  const { url, text } = orders.buildWhatsAppLink(order);
  res.json({
    ok: true,
    order: {
      id: order.id,
      orderNumber: order.order_id,
      customerName: order.customer_name,
      phone: order.mobile,
      address: order.address,
      city: order.city,
      notes: order.instructions,
      paymentMethod: order.payment_method,
      itemCount: order.items.reduce((n, i) => n + i.quantity, 0),
      status: displayStatus(order.status),
      createdAt: new Date(order.created_at + 'Z').toISOString(),
    },
    items: order.items.map((i, idx) => ({
      id: idx,
      productName: i.name,
      size: i.size,
      color: i.color,
      quantity: i.quantity,
      image: i.image,
      productSlug: i.slug,
    })),
    whatsapp: url,
    receipt: text,
  });
});

// ---------- Site / settings ----------
router.get('/site', (req, res) => {
  const config = require('../config');
  res.json({
    ok: true,
    brand: config.brand,
    whatsapp: `+${config.whatsapp.number}`,
    paymentInstructions: {
      cod: db.getSetting('payment_cod_instructions', 'Cash on delivery.'),
      advance: db.getSetting('payment_advance_instructions', ''),
      advanceDetails: db.getSetting('payment_advance_details', ''),
    },
    deliveryNote: db.getSetting('delivery_note', ''),
  });
});

module.exports = router;
