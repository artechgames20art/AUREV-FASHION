// AUREV FASHION — central configuration
// All secrets / configurable values live here. Override via environment variables.
// Admin credentials default to values stored ONLY on the server (never exposed to the client).
const path = require('path');

// Minimal .env loader (no external dependency)
try {
  const fs = require('fs');
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
      if (m && !(m[1] in process.env)) {
        let v = m[2].trim().replace(/^["']|["']$/g, '');
        process.env[m[1]] = v;
      }
    }
  }
} catch (_) { /* env loading is best-effort */ }

module.exports = {
  // Brand identity
  brand: {
    name: 'AUREV FASHION',
    short: 'AUREV',
    tagline: 'ONLY FOR MILLIONAIRES',
    secondaryTagline: 'Style That Speaks Before You Do.',
  },

  // Server
  port: process.env.PORT || 3000,
  host: '0.0.0.0',

  // Paths
  root: path.join(__dirname, '..'),
  dataDir: path.join(__dirname, '..', 'data'),
  productsSeed: path.join(__dirname, '..', 'data', 'products.json'),
  // On hosted platforms, point DATABASE_PATH at a persistent disk/volume
  // (for example /var/data/aurev.db) so orders survive restarts/redeploys.
  dbPath: process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'aurev.db'),
  uploadsDir: process.env.UPLOADS_DIR || path.join(__dirname, '..', 'public', 'uploads'),

  // WhatsApp order integration — official order number
  whatsapp: {
    number: '923706949224', // +923706949224 without leading +
    baseUrl: 'https://wa.me/',
  },

  // Admin authentication. Set ADMIN_USER / ADMIN_PASS env in production.
  admin: {
    username: process.env.ADMIN_USER || 'admin',
    password: process.env.ADMIN_PASS || 'aurev-admin-2026',
    sessionSecret: process.env.SESSION_SECRET || 'aurev-fashion-session-secret-change-me',
  },

  // Default configurable options (managed by admin later)
  defaults: {
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black', 'Navy', 'Grey', 'Cream'],
  },
};
