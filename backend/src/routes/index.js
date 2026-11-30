const express = require('express');
const { identityMiddleware } = require('../middleware/identity.middleware');

const { createHealthController } = require('../controllers/health.controller');
const { createApplicationsController } = require('../controllers/applications.controller');
const { createDashboardController } = require('../controllers/dashboard.controller');
const { createGuidanceController } = require('../controllers/guidance.controller');

const { healthRoutes } = require('./health.routes');
const { applicationsRoutes } = require('./applications.routes');
const { dashboardRoutes } = require('./dashboard.routes');
const { guidanceRoutes } = require('./guidance.routes');
const { aiRoutes } = require('./ai.routes');

// Mounted at /api. Order matters:
// 1. Health is public, so it is registered before identity middleware.
// 2. Every route after that requires (or defaults) the demo identity.
function createApiRouter(service) {
  const router = express.Router();

  const health = createHealthController();
  const applications = createApplicationsController(service);
  const dashboard = createDashboardController(service);
  const guidance = createGuidanceController(service);

  router.use('/health', healthRoutes(health));

  router.use(identityMiddleware);

  router.use('/applications', applicationsRoutes(applications));
  router.use('/dashboard', dashboardRoutes(dashboard));
  router.use('/guidance', guidanceRoutes(guidance));
  router.use('/ai', aiRoutes(guidance));

  return router;
}

module.exports = { createApiRouter };