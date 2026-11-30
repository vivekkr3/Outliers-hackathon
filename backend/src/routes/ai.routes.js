const express = require('express');

function aiRoutes(controller) {
  const router = express.Router();
  router.post('/review', controller.handle);
  return router;
}

module.exports = { aiRoutes };