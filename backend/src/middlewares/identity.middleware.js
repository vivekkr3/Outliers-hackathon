const { identity } = require('../service');

// Demo-only identity from headers. Not real authentication.
// Maps the legacy 'employee' / 'admin' roles to 'reviewer'.
function identityMiddleware(req, _res, next) {
  const rawRole = req.get('X-Demo-Role');
  const role =
    rawRole === 'employee' || rawRole === 'admin' ? 'reviewer' : rawRole || 'customer';

  const defaultUser = role === 'reviewer' ? 'demo-reviewer' : 'demo-customer';
  req.actor = identity(role, req.get('X-Demo-User') || defaultUser);
  next();
}

module.exports = { identityMiddleware };