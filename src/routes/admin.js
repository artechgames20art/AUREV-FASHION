// AUREV FASHION — admin dashboard routes (protected)
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const db = require('../db');
const config = require('../config');

// ---- Auth guard ----
function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  return res.redirect('/admin/login');
}

function hashPassword(pw) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

// ---- Login / logout (public) ----
router.get('/login', (req, res) => {
  if (req.session && req.session.admin) return res.redirect('/admin');
  res.render('admin/login', { title: 'Admin Login — AUREV FASHION', error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.getAdmin(username);
  if (admin && admin.password_hash === hashPassword(password)) {
    req.session.admin = { username };
    return res.redirect('/admin');
  }
  res.status(401).render('admin/login', { title: 'Admin Login — AUREV FASHION', error: 'Invalid credentials.' });
});

// Logout handled via POST to avoid GET state change
router.post('/logout', (req, res) => {
  delete req.session.admin;
  res.redirect('/admin/login');
});

// All routes below require admin authentication
router.use(requireAdmin);

// ---- Dashboard ----
router.get('/', (req, res) => {
  const products = db.getProducts();
  const orders = db.getOrders();
  const categories = db.getCategories();
  res.render('admin/dashboard', { active:'dashboard',
    title: 'Admin Dashboard — AUREV FASHION',
    flash: req.query.msg || null,
    productCount: products.length,
    orderCount: orders.length,
    pendingCount: orders.filter(o => o.status === 'pending').length,
    recentOrders: orders.slice(0, 5),
    categories,
  });
});

// ---- Products ----
router.get('/products', (req, res) => {
  const products = db.getProducts();
  res.render('admin/products', { title: 'Manage Products — AUREV FASHION', products, error: null, flash: req.query.msg || null, active:'products', categories: db.getCategories() });
});

router.post('/products/save', (req, res) => {
  const { id, slug, name, category, image, description, availability, featured, price } = req.body;
  const toList = (v) => {
    if (Array.isArray(v)) return v.filter(Boolean);
    if (typeof v === 'string') return v.split(',').map(s => s.trim()).filter(Boolean);
    return [];
  };
  const sizes = toList(req.body.sizes);
  const colors = toList(req.body.colors);
  const dbg = db.getDb();
  const existing = id ? db.getProductById(id) : null;

  if (!name) return res.redirect('/admin/products?msg=Name+required');
  const finalId = existing ? existing.id : (slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36));
  const finalSlug = existing ? existing.slug : (slug || finalId);

  dbg.prepare(`INSERT INTO products (id, slug, name, base_name, category, image, description, sizes, colors,
    availability, featured, price) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, name=excluded.name, base_name=excluded.base_name,
    category=excluded.category, image=excluded.image, description=excluded.description, sizes=excluded.sizes,
    colors=excluded.colors, availability=excluded.availability, featured=excluded.featured, price=excluded.price`).run(
    finalId, finalSlug, name, name, category || 'Hoodies',
    image || (existing ? existing.image : ''), description || '',
    JSON.stringify(sizes), JSON.stringify(colors),
    availability || 'available', featured ? 1 : 0,
    price ? parseFloat(price) : null
  );
  res.redirect('/admin/products?msg=Product+saved');
});

router.post('/products/delete', (req, res) => {
  db.getDb().prepare('DELETE FROM products WHERE id = ?').run(req.body.id);
  res.redirect('/admin/products?msg=Product+deleted');
});

// ---- Image upload ----
router.post('/upload', (req, res) => {
  const file = req.body.imageData || '';
  if (!file || !file.startsWith('data:image')) return res.status(400).json({ error: 'No image' });
  const ext = file.split(',')[0].split('/')[1].split(';')[0];
  const buf = Buffer.from(file.split(',')[1], 'base64');
  const fn = `product-${Date.now()}.${ext === 'jpeg' ? 'jpg' : ext}`;
  fs.mkdirSync(config.uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(config.uploadsDir, fn), buf);
  res.json({ ok: true, url: `/uploads/${fn}` });
});

// ---- Categories ----
router.get('/categories', (req, res) => {
  res.render('admin/categories', { title: 'Manage Categories — AUREV FASHION', categories: db.getCategories(), error: null, active:'categories' });
});

router.post('/categories/save', (req, res) => {
  const { slug, name, description, sort_order } = req.body;
  if (!name) return res.redirect('/admin/categories?msg=Name+required');
  const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  db.getDb().prepare(`INSERT INTO categories (slug, name, description, sort_order) VALUES (?,?,?,?)
    ON CONFLICT(slug) DO UPDATE SET name=excluded.name, description=excluded.description, sort_order=excluded.sort_order`)
    .run(finalSlug, name, description || '', parseInt(sort_order, 10) || 0);
  res.redirect('/admin/categories?msg=Category+saved');
});

router.post('/categories/delete', (req, res) => {
  db.getDb().prepare('DELETE FROM categories WHERE slug = ?').run(req.body.slug);
  res.redirect('/admin/categories?msg=Category+deleted');
});

// ---- Orders ----
router.get('/orders', (req, res) => {
  res.render('admin/orders', { title: 'Orders — AUREV FASHION', orders: db.getOrders(), flash: req.query.msg || null, active:'orders' });
});

router.get('/orders/:orderId', (req, res) => {
  const order = db.getOrderByOrderId(req.params.orderId);
  if (!order) return res.status(404).render('pages/404', { title: 'Order Not Found' });
  res.render('admin/order-detail', { title: `Order ${order.order_id} — AUREV FASHION`, order, active:'orders' });
});

router.post('/orders/:orderId/status', (req, res) => {
  db.updateOrderStatus(req.params.orderId, req.body.status);
  res.redirect(`/admin/orders/${req.params.orderId}`);
});

// ---- Settings ----
router.get('/settings', (req, res) => {
  const s = db.getAllSettings();
  res.render('admin/settings', { title: 'Settings — AUREV FASHION', s, flash: req.query.msg || null, active:'settings', whatsappNumber: `+${config.whatsapp.number}` });
});

router.post('/settings', (req, res) => {
  const keys = [
    'payment_cod_instructions', 'payment_advance_instructions', 'payment_advance_details',
    'delivery_note', 'default_sizes', 'default_colors',
  ];
  for (const k of keys) {
    if (req.body[k] !== undefined) db.setSetting(k, req.body[k]);
  }
  res.redirect('/admin/settings?msg=Settings+saved');
});

module.exports = router;
