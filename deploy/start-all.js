// AUREV FASHION — one-service production launcher
//
// Starts the existing Express/SQLite backend and the Next.js storefront as two
// internal processes, then exposes one public port:
//   /         -> Next.js storefront
//   /admin/*  -> Express admin panel
//   /api/*    -> Express JSON API
//   /css,/js  -> admin assets from the Express app
//
// This is for platforms that give one public URL/port per web service
// (Render, Railway, a VPS, etc.). Locally, the two apps can still be run
// separately exactly as before.
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const rootDir = path.join(__dirname, '..');
const frontendDir = path.join(rootDir, 'frontend');

const publicPort = Number(process.env.PORT || 8080);
const backendPort = Number(process.env.BACKEND_INTERNAL_PORT || 3001);
const frontendPort = Number(process.env.FRONTEND_INTERNAL_PORT || 3000);
const backendBase = `http://127.0.1:${backendPort}`;
const frontendBase = `http://127.0.1:${frontendPort}`;

const children = [];
let shuttingDown = false;

function start(name, command, args, cwd, env) {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: 'inherit',
  });
  children.push(child);
  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      console.error(`[aurev] ${name} stopped (code=${code}, signal=${signal || 'none'}). Shutting down.`);
      shutdown(code || 1);
    }
  });
  return child;
}

async function waitFor(name, url, timeoutMs = 120000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) {
        console.log(`[aurev] ${name} ready: ${url} (${res.status})`);
        return;
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`${name} did not become ready at ${url}: ${lastError && lastError.message}`);
}

function targetPortFor(pathname) {
  const backendPrefixes = ['/admin', '/api', '/css', '/js', '/uploads', '/data'];
  for (const prefix of backendPrefixes) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return backendPort;
  }
  return frontendPort;
}

function proxy(req, res, port) {
  const headers = {
    ...req.headers,
    'x-forwarded-host': req.headers.host || '',
    'x-forwarded-proto': req.headers['x-forwarded-proto'] || 'http',
    'x-forwarded-for': req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
  };

  const upstream = http.request(
    {
      hostname: '127.0.1',
      port,
      path: req.url,
      method: req.method,
      headers,
    },
    (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers);
      upstreamRes.pipe(res);
    }
  );

  upstream.on('error', (err) => {
    if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`AUREV service is starting or unavailable. (${err.message})`);
  });

  req.pipe(upstream);
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 500).unref();
}

process.on('SIGTERM', () => shutdown(0));
process.on('SIGINT', () => shutdown(0));

async function main() {
  console.log(`[aurev] Starting backend on internal ${backendBase}`);
  start('backend', process.execPath, [path.join(rootDir, 'src', 'app.js')], rootDir, {
    PORT: String(backendPort),
  });

  console.log(`[aurev] Starting storefront on internal ${frontendBase}`);
  start(
    'storefront',
    process.execPath,
    [path.join(frontendDir, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', String(frontendPort), '-H', '127.0.1'],
    frontendDir,
    {
      AUREV_BACKEND: backendBase,
      NEXT_TELEMETRY_DISABLED: '1',
    }
  );

  await Promise.all([
    waitFor('backend', `${backendBase}/api/categories`),
    waitFor('storefront', `${frontendBase}/`),
  ]);

  const gateway = http.createServer((req, res) => {
    let pathname = '/';
    try {
      pathname = new URL(req.url, 'http://localhost').pathname;
    } catch {
      pathname = req.url || '/';
    }

    if (pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, service: 'aurev-fashion' }));
      return;
    }

    proxy(req, res, targetPortFor(pathname));
  });

  gateway.listen(publicPort, '0.0.0', () => {
    console.log(`[aurev] Public gateway listening on http://0.0:${publicPort}`);
    console.log('[aurev] Store: /  |  Admin: /admin  |  API: /api');
  });
}

main().catch((err) => {
  console.error('[aurev] Startup failed:', err);
  shutdown(1);
});
