const express = require('express');

function applicationsRoutes(controller) {
  const router = express.Router();

  router.post('/', controller.create);
  router.get('/', controller.list);
  router.get('/:id', controller.get);
  router.patch('/:id', controller.update);
  router.get('/:id/validate', controller.validate);
  router.post('/:id/submit', controller.submit);
  router.post('/:id/help', controller.help);
  router.post('/:id/review', controller.review);
  router.get('/:id/history', controller.history);

  return router;
}

module.exports = { applicationsRoutes };