function errorMiddleware(err, req, res, next) {
  const status = err.status || (res.statusCode >= 400 ? res.statusCode : 500);

  // Multer specific errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      message: 'File size exceeds 5 MB limit.',
      detail: 'The uploaded file is too large. Maximum permitted file size is 5 MB.'
    });
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: 'Validation failed',
      detail: messages.join(', '),
      errors: err.errors
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      message: `An account with this ${field} already exists.`,
      detail: `Duplicate value for ${field}`
    });
  }

  if (status === 500) {
    console.error('Unhandled Server Error:', err);
  }

  res.status(status).json({
    message: err.message || 'An unexpected internal error occurred.',
    detail: err.detail || err.message,
    ...(err.validation ? { validation: err.validation } : {})
  });
}

module.exports = { errorMiddleware };
