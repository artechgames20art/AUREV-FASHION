// AUREV FASHION — Express application
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const config = require('./config');
const db = require('./db');
const { ensureAdmin } = db;

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/data', express.static(path.join(__dirname, '..', 'data')));

// Session (signed cookie, stateless-ish via memory store for admin)
const crypto = require('crypto');
const sessions = new Map();
app.use((req, res, next) => {
  const cookies = (req.headers.cookie || '').split(';').map(c => c.trim());
  let sid = null;
  for (const c of cookies) {
    if (c.startsWith('aurev_sid=')) sid = c.slice('aurev_sid='.length);
  }
  req.session = {};
  if (sid && sessions.has(sid)) {
    req.session = sessions.get(sid);
    req.sessionId = sid;
  }
  res.locals.brand = config.brand;
  res.locals.cartCount = 0;
  next();
});
// Create the session up front and set the cookie immediately so it persists
// across requests (setting it in a 'finish' callback happens too late).
app.use((req, res, next) => {
  if (!req.sessionId) {
    const sid = crypto.randomBytes(24).toString('hex');
    req.sessionId = sid;
    req.session = {};
    sessions.set(sid, req.session);
    res.setHeader('Set-Cookie', `aurev_sid=${sid}; HttpOnly; Path=/; SameSite=Lax`);
  } else {
    req.session = sessions.get(req.sessionId) || {};
    sessions.set(req.sessionId, req.session);
  }
  // Live cart count available to every page (header badge)
  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((n, i) => n + (i.quantity || 0), 0);
  next();
});

function isAdmin(req) { return !!(req.session && req.session.admin); }
app.use((req, res, next) => { res.locals.isAdmin = isAdmin(req); next(); });

// Make config + helpers available to views
app.use((req, res, next) => {
  res.locals.config = config;
  res.locals.whatsappNumber = `+${config.whatsapp.number}`;
  // colour name -> hex swatch for product selectors
  res.locals.colorSwatch = (name) => {
    const map = {
      black: '#1a1a1f', navy: '#1f2a44', grey: '#6b6b6b', cream: '#e8e0d0',
      white: '#f0f0f0', red: '#a83232', green: '#2f5d3a', blue: '#2a4a7a',
      brown: '#6b4a2f', burgundy: '#5a2432', charcoal: '#333338', maroon: '#5a1a1a',
    };
    return map[String(name).toLowerCase()] || '#888888';
  };
  next();
});

// ---- Routes ----
app.use('/', require('./routes/shop'));
app.use('/cart', require('./routes/cart'));
app.use('/checkout', require('./routes/checkout'));
app.use('/admin', require('./routes/admin'));
// JSON API for the Next.js frontend
app.use('/api', require('./routes/api'));

// 404
app.use((req, res) => {
  res.status(404).render('pages/404', { title: 'Not Found' });
});

module.exports = app;
if (require.main === module) {
  db.getDb();
  ensureAdmin();
  app.listen(config.port, config.host, () => {
    console.log(`AUREV FASHION running at http://localhost:${config.port}`);
  });
}
