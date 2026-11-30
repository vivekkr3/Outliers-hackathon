const express = require('express');
const { makeService } = require('./service');
const { corsMiddleware } = require('./config/cors');
const { createApiRouter } = require('./routes');
const { notFound, errorHandler } = require('./middleware/error.middleware');

function createApp(db) {
  const app = express();
  const service = makeService(db);

  app.disable('x-powered-by');
  app.use(corsMiddleware());
  app.use(express.json({ limit: '32kb' }));

  app.use('/api', createApiRouter(service));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };