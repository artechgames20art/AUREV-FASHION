// AUREV FASHION — database layer (Node.js built-in SQLite, no native deps)
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const config = require('../config');

let db = null;

function getDb() {
  if (db) return db;
  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
  db = new DatabaseSync(config.dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema();
  seedIfEmpty();
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      base_name TEXT,
      category TEXT NOT NULL,
      collection TEXT,
      gender TEXT DEFAULT 'unisex',
      image TEXT NOT NULL,
      description TEXT DEFAULT '',
      details TEXT DEFAULT '[]',
      sizes TEXT DEFAULT '[]',
      colors TEXT DEFAULT '[]',
      availability TEXT DEFAULT 'available',
      featured INTEGER DEFAULT 0,
      price REAL,
      catalog TEXT,
      page INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      whatsapp TEXT,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT,
      instructions TEXT,
      payment_method TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      items TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS admins (
      username TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

function seedIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  if (count > 0) return;

  const products = JSON.parse(fs.readFileSync(config.productsSeed, 'utf8'));
  const insertProduct = db.prepare(`
    INSERT INTO products (id, slug, name, base_name, category, collection, gender, image, description,
      details, sizes, colors, availability, featured, price, catalog, page)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of products) {
    insertProduct.run(
      p.id, p.slug, p.name, p.baseName, p.category || p.collection, p.collection, p.gender || 'unisex', p.image, p.description || '',
      JSON.stringify(p.details || []), JSON.stringify(p.sizes || []), JSON.stringify(p.colors || []),
      p.availability || 'available', p.featured ? 1 : 0,
      p.price ?? null, p.catalog, p.page
    );
  }

  // Categories align with the frontend nav: Men / Women / Casual / Winter
  const cats = [
    { slug: 'men', name: 'Men', sort: 1 },
    { slug: 'women', name: 'Women', sort: 2 },
    { slug: 'casual', name: 'Casual', sort: 3 },
    { slug: 'winter', name: 'Winter', sort: 4 },
  ];
  const insCat = db.prepare('INSERT INTO categories (slug, name, description, sort_order) VALUES (?, ?, ?, ?)');
  for (const c of cats) insCat.run(c.slug, c.name, '', c.sort);

  // Configurable defaults
  const insSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  insSetting.run('payment_cod_instructions', 'Payment is collected in cash upon delivery by the courier. Please keep the exact amount ready.');
  insSetting.run('payment_advance_instructions', 'Advance payment details will be shared by our team after order confirmation. A 20% advance is standard for advance-payment orders.');
  insSetting.run('payment_advance_details', 'Bank transfer / Easypaisa / Jazzcash — account details will be provided by AUREV FASHION support after order confirmation.');
  insSetting.run('delivery_note', 'Delivery across Pakistan. Orders are dispatched within 2-3 business days of confirmation.');
  insSetting.run('default_sizes', JSON.stringify(config.defaults.sizes));
  insSetting.run('default_colors', JSON.stringify(config.defaults.colors));
}

// ----- Settings helpers -----
function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}
function setSetting(key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key, value == null ? '' : String(value));
}
function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const o = {};
  for (const r of rows) o[r.key] = r.value;
  return o;
}

// ----- Product helpers -----
function rowToProduct(r) {
  return {
    ...r,
    sizes: JSON.parse(r.sizes || '[]'),
    colors: JSON.parse(r.colors || '[]'),
    details: JSON.parse(r.details || '[]'),
    featured: !!r.featured,
    price: r.price == null ? null : r.price,
  };
}
function getProducts({ category, featured, search, limit } = {}) {
  let sql = 'SELECT * FROM products WHERE 1=1';
  const args = [];
  if (category) { sql += ' AND category = ?'; args.push(category); }
  if (featured) sql += ' AND featured = 1';
  if (search) { sql += ' AND (name LIKE ? OR base_name LIKE ?)'; args.push(`%${search}%`, `%${search}%`); }
  sql += ' ORDER BY base_name, page';
  if (limit) { sql += ' LIMIT ?'; args.push(limit); }
  return db.prepare(sql).all(...args).map(rowToProduct);
}
function getProductBySlug(slug) {
  const r = db.prepare('SELECT * FROM products WHERE slug = ?').get(slug);
  return r ? rowToProduct(r) : null;
}
function getProductById(id) {
  const r = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return r ? rowToProduct(r) : null;
}
function getCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY sort_order').all();
}

// ----- Order helpers -----
function createOrder(o) {
  db.prepare(`INSERT INTO orders (order_id, customer_name, mobile, whatsapp, address, city,
    postal_code, instructions, payment_method, status, items)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    o.order_id, o.customer_name, o.mobile, o.whatsapp || '', o.address, o.city,
    o.postal_code || '', o.instructions || '', o.payment_method, o.status || 'pending',
    JSON.stringify(o.items)
  );
  return getOrderByOrderId(o.order_id);
}
function getOrderByOrderId(orderId) {
  const r = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId);
  return r ? { ...r, items: JSON.parse(r.items || '[]') } : null;
}
function getOrders() {
  return db.prepare('SELECT * FROM orders ORDER BY datetime(created_at) DESC').all()
    .map(r => ({ ...r, items: JSON.parse(r.items || '[]') }));
}
function updateOrderStatus(orderId, status) {
  db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE order_id = ?").run(status, orderId);
  return getOrderByOrderId(orderId);
}

// ----- Admin helpers -----
function getAdmin(username) {
  return db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
}
function ensureAdmin() {
  const crypto = require('crypto');
  const existing = db.prepare('SELECT COUNT(*) AS c FROM admins').get().c;
  if (existing === 0) {
    const hash = crypto.createHash('sha256').update(config.admin.password).digest('hex');
    db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(config.admin.username, hash);
  }
}

module.exports = {
  getDb, getSetting, setSetting, getAllSettings,
  getProducts, getProductBySlug, getProductById, getCategories,
  createOrder, getOrderByOrderId, getOrders, updateOrderStatus,
  getAdmin, ensureAdmin, rowToProduct,
};
