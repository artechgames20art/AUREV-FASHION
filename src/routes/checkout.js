// AUREV FASHION — checkout & order confirmation routes
const express = require('express');
const router = express.Router();
const db = require('../db');
const orders = require('../orders');

function getCart(req) { return req.session.cart || []; }

// Checkout form
router.get('/', (req, res) => {
  const cart = getCart(req).map(ci => {
    const p = db.getProductById(ci.id);
    return p ? { id: p.id, slug: p.slug, name: p.name, image: p.image, quantity: ci.quantity, size: ci.size, color: ci.color } : null;
  }).filter(Boolean);

  const cod = db.getSetting('payment_cod_instructions', 'Cash on delivery.');
  const adv = db.getSetting('payment_advance_instructions', '');
  const advDetails = db.getSetting('payment_advance_details', '');
  const deliveryNote = db.getSetting('delivery_note', '');

  res.render('pages/checkout', {
    title: 'Checkout — AUREV FASHION',
    cart, cod, adv, advDetails, deliveryNote,
    errors: {}, values: {},
  });
});

// Submit order
router.post('/', (req, res) => {
  const { customer_name, mobile, whatsapp, address, city, postal_code, instructions, payment_method } = req.body;
  const cart = getCart(req).map(ci => {
    const p = db.getProductById(ci.id);
    return p ? { id: p.id, slug: p.slug, name: p.name, image: p.image, quantity: ci.quantity, size: ci.size, color: ci.color } : null;
  }).filter(Boolean);

  const errors = {};
  if (!customer_name || !customer_name.trim()) errors.customer_name = 'Full name is required.';
  if (!mobile || !mobile.trim()) errors.mobile = 'Mobile number is required.';
  if (!address || !address.trim()) errors.address = 'Delivery address is required.';
  if (!city || !city.trim()) errors.city = 'City is required.';
  if (!payment_method) errors.payment_method = 'Please select a payment method.';
  if (cart.length === 0) errors.cart = 'Your cart is empty.';

  const values = { customer_name, mobile, whatsapp, address, city, postal_code, instructions, payment_method };
  if (Object.keys(errors).length) {
    return res.status(400).render('pages/checkout', {
      title: 'Checkout — AUREV FASHION', cart,
      cod: db.getSetting('payment_cod_instructions', 'Cash on delivery.'),
      adv: db.getSetting('payment_advance_instructions', ''),
      advDetails: db.getSetting('payment_advance_details', ''),
      deliveryNote: db.getSetting('delivery_note', ''),
      errors, values,
    });
  }

  const orderId = orders.generateOrderId();
  const order = db.createOrder({
    order_id: orderId,
    customer_name: customer_name.trim(),
    mobile: mobile.trim(),
    whatsapp: (whatsapp || '').trim(),
    address: address.trim(),
    city: city.trim(),
    postal_code: (postal_code || '').trim(),
    instructions: (instructions || '').trim(),
    payment_method: payment_method,
    status: 'pending',
    items: cart.map(i => ({ id: i.id, slug: i.slug, name: i.name, quantity: i.quantity, size: i.size, color: i.color, image: i.image })),
  });

  // Clear cart
  req.session.cart = [];

  const { url } = orders.buildWhatsAppLink(order);
  res.render('pages/receipt', {
    title: 'Order Receipt — AUREV FASHION',
    order, whatsappUrl: url,
    receiptText: orders.buildReceiptText(order),
    whatsappNumber: `+${require('../config').whatsapp.number}`,
  });
});

module.exports = router;
