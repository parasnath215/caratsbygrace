import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Lightweight .env loader (does not override existing environment variables) ──
const ENV_PATH = path.join(__dirname, '.env');
function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.error('Failed to read .env file:', err.message);
  }
}
loadDotEnv(ENV_PATH);

// ── CLI Port Override (e.g., `node index.js --port 5000`) ──
const portFlagIdx = process.argv.indexOf('--port');
const cliPort =
  portFlagIdx !== -1 && process.argv[portFlagIdx + 1]
    ? Number(process.argv[portFlagIdx + 1])
    : null;

const app = express();
const PORT = cliPort || Number(process.env.PORT) || 3000;
const distPath = path.join(__dirname, 'dist');

app.disable('x-powered-by');
app.set('trust proxy', 1);

// ── Strong Password Policy & Scrypt Hashing ──
const COMMON_WEAK_PASSWORDS = new Set([
  'password123456',
  'admin123456789',
  'caratsbygrace1',
  'qwertyuiop1234',
  'letmein1234567',
]);

function validateStrongPassword(password) {
  if (typeof password !== 'string') {
    return { valid: false, reason: 'Password must be a string.' };
  }
  if (password.length < 14) {
    return { valid: false, reason: 'Password must be at least 14 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, reason: 'Password must not exceed 128 characters.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one number.' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one special character.' };
  }
  if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase())) {
    return { valid: false, reason: 'Password is too common. Choose a unique passphrase.' };
  }
  return { valid: true };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

let activePasswordHash = null;
if (process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_HASH.startsWith('scrypt$')) {
  activePasswordHash = process.env.ADMIN_PASSWORD_HASH.trim();
} else if (process.env.ADMIN_PASSWORD) {
  const check = validateStrongPassword(process.env.ADMIN_PASSWORD);
  if (check.valid) {
    activePasswordHash = hashPassword(process.env.ADMIN_PASSWORD);
  } else {
    console.error(`[SECURITY] ADMIN_PASSWORD rejected: ${check.reason}`);
  }
}

if (!activePasswordHash) {
  console.warn(
    '[SECURITY] Admin login is disabled until ADMIN_PASSWORD_HASH (or a strong ADMIN_PASSWORD) is set in .env.'
  );
}

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_COOKIE_NAME = 'cbg_admin_session';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const revokedTokens = new Map(); // jti -> expiresAt

function isHttpsRequest(req) {
  return Boolean(req.secure || req.get('x-forwarded-proto') === 'https');
}

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies = {};
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function signSessionToken() {
  const now = Date.now();
  const payload = {
    sub: 'admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return { token: `${encodedPayload}.${sig}`, payload };
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx === -1) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload || payload.sub !== 'admin' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    if (payload.jti && revokedTokens.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function setSessionCookie(req, res, token) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttpsRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req, res) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

// ── Security Headers Middleware ──
const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://drive.google.com https://*.googleusercontent.com",
  "media-src 'self' data: blob:",
  "frame-src 'self' https://www.instagram.com https://www.google.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Content-Security-Policy', CSP_DIRECTIVES);
  if (isHttpsRequest(req) || process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// ── In-Memory Sliding/Window Rate Limiters ──
function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function createRateLimiter({ windowMs, max, message }) {
  const store = new Map();

  // Periodic cleanup
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetAt) store.delete(key);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  timer.unref?.();

  return (req, res, next) => {
    const now = Date.now();
    const key = getClientIp(req);
    let entry = store.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        error: message || 'Too many requests. Please try again later.',
        retryAfterSeconds,
      });
    }
    return next();
  };
}

// Failed-login brute-force tracker (5 failed attempts -> 15 min lockout per IP)
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_FAILURES = 5;
const loginFailures = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [ip, rec] of loginFailures.entries()) {
    if (now > rec.resetAt) loginFailures.delete(ip);
  }
  for (const [jti, exp] of revokedTokens.entries()) {
    if (now > exp) revokedTokens.delete(jti);
  }
}, 5 * 60 * 1000).unref?.();

function getLoginAttemptStatus(ip) {
  const now = Date.now();
  const rec = loginFailures.get(ip);
  if (!rec || now > rec.resetAt) {
    return { blocked: false, remainingAttempts: MAX_LOGIN_FAILURES, retryAfterSeconds: 0 };
  }
  const remainingAttempts = Math.max(0, MAX_LOGIN_FAILURES - rec.failures);
  const retryAfterSeconds = Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
  return {
    blocked: rec.failures >= MAX_LOGIN_FAILURES,
    remainingAttempts,
    retryAfterSeconds,
  };
}

function recordLoginFailure(ip) {
  const now = Date.now();
  let rec = loginFailures.get(ip);
  if (!rec || now > rec.resetAt) {
    rec = { failures: 0, resetAt: now + LOGIN_WINDOW_MS };
  }
  rec.failures += 1;
  if (rec.failures >= MAX_LOGIN_FAILURES) {
    rec.resetAt = now + LOGIN_WINDOW_MS;
  }
  loginFailures.set(ip, rec);
  return getLoginAttemptStatus(ip);
}

const globalLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 300,
  message: 'Too many requests from this IP. Please slow down.',
});

const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: 'API rate limit exceeded. Please try again shortly.',
});

const passwordChangeLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many password change attempts. Please wait 15 minutes.',
});

app.use(globalLimiter);
app.use('/api', apiLimiter);
app.use('/api', express.json({ limit: '16kb' }));

// ── CSRF & Auth Middleware for /api/admin ──
function verifySameOriginAndHeader(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  if (req.get('x-requested-with') !== 'XMLHttpRequest') {
    return res.status(403).json({ error: 'Missing required security header.' });
  }
  const origin = req.get('origin');
  const host = req.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return res.status(403).json({ error: 'Cross-origin request blocked.' });
      }
    } catch {
      return res.status(403).json({ error: 'Invalid origin header.' });
    }
  }
  return next();
}

function requireAdminAuth(req, res, next) {
  const cookies = parseCookies(req);
  const payload = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.adminSession = payload;
  return next();
}

app.use('/api/admin', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/admin/session', (req, res) => {
  const cookies = parseCookies(req);
  const payload = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  const attemptStatus = getLoginAttemptStatus(getClientIp(req));
  res.json({
    authenticated: Boolean(payload),
    expiresAt: payload ? payload.exp : null,
    configured: Boolean(activePasswordHash),
    rateLimit: attemptStatus,
  });
});

app.post('/api/admin/login', verifySameOriginAndHeader, (req, res) => {
  if (!activePasswordHash) {
    return res.status(503).json({
      error: 'Admin password is not configured on the server (.env).',
    });
  }

  const ip = getClientIp(req);
  const currentStatus = getLoginAttemptStatus(ip);
  if (currentStatus.blocked) {
    res.setHeader('Retry-After', String(currentStatus.retryAfterSeconds));
    return res.status(429).json({
      error: `Too many failed login attempts. Try again in ${Math.ceil(currentStatus.retryAfterSeconds / 60)} minute(s).`,
      retryAfterSeconds: currentStatus.retryAfterSeconds,
      remainingAttempts: 0,
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password || !verifyPassword(password, activePasswordHash)) {
    const updatedStatus = recordLoginFailure(ip);
    if (updatedStatus.blocked) {
      res.setHeader('Retry-After', String(updatedStatus.retryAfterSeconds));
      return res.status(429).json({
        error: `Account temporarily locked after ${MAX_LOGIN_FAILURES} failed attempts. Try again in 15 minutes.`,
        retryAfterSeconds: updatedStatus.retryAfterSeconds,
        remainingAttempts: 0,
      });
    }
    return res.status(401).json({
      error: `Invalid password. ${updatedStatus.remainingAttempts} attempt(s) remaining before lockout.`,
      remainingAttempts: updatedStatus.remainingAttempts,
    });
  }

  // Successful login: clear failures & issue signed HttpOnly session cookie
  loginFailures.delete(ip);
  const { token, payload } = signSessionToken();
  setSessionCookie(req, res, token);

  return res.json({
    authenticated: true,
    expiresAt: payload.exp,
  });
});

app.post('/api/admin/logout', verifySameOriginAndHeader, (req, res) => {
  const cookies = parseCookies(req);
  const payload = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (payload?.jti) {
    revokedTokens.set(payload.jti, payload.exp);
  }
  clearSessionCookie(req, res);
  res.json({ authenticated: false });
});

app.post(
  '/api/admin/change-password',
  passwordChangeLimiter,
  verifySameOriginAndHeader,
  requireAdminAuth,
  (req, res) => {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyPassword(currentPassword, activePasswordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const strength = validateStrongPassword(newPassword);
    if (!strength.valid) {
      return res.status(400).json({ error: strength.reason });
    }

    if (verifyPassword(newPassword, activePasswordHash)) {
      return res.status(400).json({
        error: 'New password must be different from your current password.',
      });
    }

    const newHash = hashPassword(newPassword);
    activePasswordHash = newHash;

    // Persist rotated hash to .env (removing any plaintext ADMIN_PASSWORD)
    try {
      const existingLines = fs.existsSync(ENV_PATH)
        ? fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/)
        : [];
      const filtered = existingLines.filter(
        (l) =>
          !l.trim().startsWith('ADMIN_PASSWORD_HASH=') &&
          !l.trim().startsWith('ADMIN_PASSWORD=')
      );
      filtered.unshift(`ADMIN_PASSWORD_HASH=${newHash}`);
      fs.writeFileSync(ENV_PATH, filtered.filter((l, i, arr) => !(l === '' && i === arr.length - 1)).join('\n') + '\n', {
        encoding: 'utf8',
        mode: 0o600,
      });
    } catch (err) {
      console.error('Failed to persist rotated hash to .env:', err.message);
    }

    // Rotate session cookie after password change
    if (req.adminSession?.jti) {
      revokedTokens.set(req.adminSession.jti, req.adminSession.exp);
    }
    const { token, payload } = signSessionToken();
    setSessionCookie(req, res, token);

    return res.json({
      ok: true,
      expiresAt: payload.exp,
      message: 'Admin password updated and session rotated.',
    });
  }
);

// Explicit JSON 404 for unknown API paths
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve static files from Vite build output (never serve dotfiles like .env or .git)
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, { dotfiles: 'deny' }));
}

// SPA fallback for React Router
app.get('*', (_req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).send('Carats by Grace — Build output not found. Please run npm run build first.');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Carats by Grace production server running on port ${PORT}`);
});
