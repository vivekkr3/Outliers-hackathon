const { ApiError } = require('../service');
const { validationView } = require('../compat');

function notFound(_req, res) {
  res.status(404).json({ detail: 'Route not found', message: 'Route not found' });
}

// Express requires four arguments for an error handler, even if _next is unused.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    const detail = err.detail;
    return res.status(err.status).json({
      detail,
      message: typeof detail === 'string' ? detail : 'Please correct the application',
      ...(detail?.issues ? validationView(detail) : {}),
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ detail: 'Malformed JSON', message: 'Malformed JSON' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ detail: 'Request too large', message: 'Request too large' });
  }

  console.error('Unexpected API error:', err.name);
  res.status(500).json({ detail: 'Internal server error', message: 'Internal server error' });
}

module.exports = { notFound, errorHandler };