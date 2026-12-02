// AUREV FASHION — shopping cart routes (persisted in server-side session)
const express = require('express');
const router = express.Router();
const db = require('../db');

function getCart(req) {
  if (!req.session.cart) req.session.cart = [];
  return req.session.cart;
}
function setCart(req, cart) {
  req.session.cart = cart;
}
function cartCount(cart) {
  return cart.reduce((n, i) => n + i.quantity, 0);
}

function refreshCount(req, res) {
  res.locals.cartCount = cartCount(getCart(req));
}

// View cart
router.get('/', (req, res) => {
  const cart = getCart(req);
  // enrich with product data
  const items = cart.map(ci => {
    const p = db.getProductById(ci.id);
    return p ? { ...p, quantity: ci.quantity, size: ci.size, color: ci.color } : null;
  }).filter(Boolean);
  refreshCount(req, res);
  res.render('pages/cart', { title: 'Shopping Cart — AUREV FASHION', cart: items });
});

// Add to cart
router.post('/add', (req, res) => {
  const { id, quantity = 1, size, color } = req.body;
  const product = db.getProductById(id) || db.getProductBySlug(id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.availability !== 'available') return res.status(400).json({ error: 'This product is not available' });

  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const cart = getCart(req);
  const key = `${id}|${size || ''}|${color || ''}`;
  const existing = cart.find(c => `${c.id}|${c.size || ''}|${c.color || ''}` === key);
  if (existing) existing.quantity += qty;
  else cart.push({ id: product.id, quantity: qty, size: size || '', color: color || '' });
  setCart(req, cart);
  refreshCount(req, res);
  res.json({ ok: true, count: cartCount(cart) });
});

// Update quantity
router.post('/update', (req, res) => {
  const { id, size, color, quantity } = req.body;
  const cart = getCart(req);
  const item = cart.find(c => c.id === id && (c.size || '') === (size || '') && (c.color || '') === (color || ''));
  if (item) {
    const q = parseInt(quantity, 10);
    if (q < 1) {
      return removeFromCart(req, res, id, size, color, true);
    }
    item.quantity = q;
  }
  setCart(req, cart);
  refreshCount(req, res);
  res.json({ ok: true, count: cartCount(cart) });
});

function removeFromCart(req, res, id, size, color, json) {
  const cart = getCart(req).filter(c => !(c.id === id && (c.size || '') === (size || '') && (c.color || '') === (color || '')));
  setCart(req, cart);
  refreshCount(req, res);
  if (json) return res.json({ ok: true, count: cartCount(cart) });
  res.redirect('/cart');
}

router.post('/remove', (req, res) => {
  removeFromCart(req, res, req.body.id, req.body.size, req.body.color, true);
});

router.post('/clear', (req, res) => {
  setCart(req, []);
  refreshCount(req, res);
  res.json({ ok: true, count: 0 });
});

module.exports = router;
