'use strict';
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const projects = require('./data/projects');
const reviews = require('./data/reviews');

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 4000;
const ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');
const CLIENT_ASSETS = path.join(__dirname, '..', 'client', 'public', 'assets');
const ENQUIRY_LOG = path.join(__dirname, 'data', 'enquiries.ndjson');
const REVIEW_LOG = path.join(__dirname, 'data', 'reviews-pending.ndjson');

const app = express();
app.disable('x-powered-by');
if (isProd) app.set('trust proxy', 1); // correct client IPs behind Nginx/Render/Railway/etc.

// ---------- security headers & CORS ----------
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'script-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'blob:'],
        'connect-src': ["'self'", ...ORIGINS],
      },
    },
  })
);

app.use(
  cors({
    origin(origin, cb) {
      // Allow same-origin / curl (no Origin header) and the configured client origins.
      if (!origin || ORIGINS.includes(origin)) return cb(null, true);
      return cb(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    maxAge: 600,
  })
);

app.use(express.json({ limit: '20kb' }));

// ---------- project demos load React/Tailwind from CDNs, so they need their own CSP ----------
app.use('/projects', (_req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://images.unsplash.com"
  );
  next();
});

// ---------- static assets (screenshots, portrait) ----------
app.use('/assets', express.static(CLIENT_ASSETS, { maxAge: isProd ? '7d' : 0 }));

// ---------- API ----------
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { ok: false, message: 'Too many messages. Please try again in a few minutes.' },
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.get('/api/projects', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ ok: true, projects });
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v) => (typeof v === 'string' ? v.replace(/\r/g, '').trim() : '');
const oneLine = (v) => v.replace(/[\r\n]+/g, ' ');

function validateContact(body) {
  const name = oneLine(clean(body && body.name));
  const email = oneLine(clean(body && body.email));
  const message = clean(body && body.message);
  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Enter your name (2–100 characters).';
  if (!EMAIL_RE.test(email) || email.length > 254) errors.email = 'Enter a valid email address.';
  if (message.length < 10) errors.message = 'Write at least 10 characters about your project.';
  else if (message.length > 5000) errors.message = 'Keep the message under 5,000 characters.';
  return { values: { name, email, message }, errors };
}

const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

async function saveEnquiry(entry) {
  await fs.promises.appendFile(ENQUIRY_LOG, JSON.stringify(entry) + '\n', 'utf8');
}

app.post('/api/contact', contactLimiter, async (req, res, next) => {
  try {
    // Honeypot: real visitors never fill the hidden "website" field. Pretend success to bots.
    if (clean(req.body && req.body.website)) return res.json({ ok: true, message: 'Message sent.' });

    const { values, errors } = validateContact(req.body);
    if (Object.keys(errors).length) {
      return res.status(422).json({ ok: false, message: 'Please fix the highlighted fields.', errors });
    }

    const entry = { receivedAt: new Date().toISOString(), ip: req.ip, ...values };
    console.log(`[contact] ${entry.receivedAt} ${values.name} <${values.email}> (${values.message.length} chars)`);

    let saved = false;
    let emailed = false;
    try {
      await saveEnquiry(entry);
      saved = true;
    } catch (err) {
      console.error('[contact] could not write enquiry log:', err.message);
    }

    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.MAIL_FROM || process.env.SMTP_USER,
          to: process.env.MAIL_TO || process.env.SMTP_USER,
          replyTo: `${values.name} <${values.email}>`,
          subject: `Project enquiry from ${values.name}`,
          text: `${values.message}\n\n— ${values.name} (${values.email})`,
        });
        emailed = true;
      } catch (err) {
        console.error('[contact] email delivery failed:', err.message);
      }
    }

    if (!saved && !emailed) {
      return res.status(500).json({ ok: false, message: 'The message could not be delivered. Email yonas@yonasdemis.dev instead.' });
    }
    return res.json({ ok: true, message: 'Message sent. Yonas will reply soon.' });
  } catch (err) {
    return next(err);
  }
});

// ---------- reviews ----------
const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { ok: false, message: 'Too many reviews from this connection. Please try again later.' },
});

app.get('/api/reviews', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ ok: true, reviews });
});

function validateReview(body) {
  const name = oneLine(clean(body && body.name));
  const role = oneLine(clean(body && body.role));
  const text = clean(body && body.text);
  const rating = Number(body && body.rating);
  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = 'Enter your name (2–80 characters).';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Choose a rating from 1 to 5 stars.';
  if (text.length < 10) errors.text = 'Write at least 10 characters.';
  else if (text.length > 600) errors.text = 'Keep your review under 600 characters.';
  return { values: { name, role: role.slice(0, 100), rating, text }, errors };
}

app.post('/api/reviews', reviewLimiter, async (req, res, next) => {
  try {
    // Honeypot: pretend success to bots.
    if (clean(req.body && req.body.website)) return res.json({ ok: true, message: 'Thanks for your review.' });

    const { values, errors } = validateReview(req.body);
    if (Object.keys(errors).length) {
      return res.status(422).json({ ok: false, message: 'Please fix the highlighted fields.', errors });
    }

    const entry = { receivedAt: new Date().toISOString(), ip: req.ip, approved: false, ...values };
    try {
      await fs.promises.appendFile(REVIEW_LOG, JSON.stringify(entry) + '\n', 'utf8');
    } catch (err) {
      console.error('[reviews] could not write review log:', err.message);
      return res.status(500).json({ ok: false, message: 'Your review could not be saved. Please try again later.' });
    }
    console.log(`[reviews] ${entry.receivedAt} ${values.name} gave ${values.rating}/5 (pending approval)`);
    return res.json({ ok: true, message: 'Thank you! Your review will appear once Yonas approves it.' });
  } catch (err) {
    return next(err);
  }
});

app.use('/api', (_req, res) => res.status(404).json({ ok: false, message: 'Not found.' }));

// ---------- production: serve the built React app ----------
if (fs.existsSync(path.join(CLIENT_DIST, 'index.html'))) {
  app.use(express.static(CLIENT_DIST, { maxAge: isProd ? '1h' : 0, index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
}

// ---------- error handler ----------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.type === 'entity.too.large' ? 413 : err.message === 'Origin not allowed by CORS' ? 403 : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ ok: false, message: status === 500 ? 'Something went wrong on the server.' : err.message });
});

app.listen(PORT, () => {
  console.log(`API ready on http://localhost:${PORT}  (${isProd ? 'production' : 'development'})`);
  console.log(`SMTP email: ${smtpConfigured ? 'enabled' : 'off – enquiries are logged to server/data/enquiries.ndjson'}`);
});
