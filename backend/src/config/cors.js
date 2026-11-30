const cors = require('cors');

const DEFAULT_ORIGINS =
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000';

function corsMiddleware() {
  const origins = (process.env.FRONTEND_ORIGINS || DEFAULT_ORIGINS)
    .split(',')
    .map((origin) => origin.trim());

  return cors({
    origin: origins,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Demo-Role', 'X-Demo-User'],
  });
}

module.exports = { corsMiddleware };