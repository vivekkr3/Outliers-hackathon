const express = require('express');

function guidanceRoutes(controller) {
  const router = express.Router();
  router.post('/', controller.handle);
  return router;
}

module.exports = { guidanceRoutes };