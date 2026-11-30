const { guidance } = require('../compat');

// Shared by POST /api/guidance and POST /api/ai/review.
function createGuidanceController(service) {
  return {
    handle: (req, res) => res.json(guidance(service, req.actor, req.body ?? {})),
  };
}

module.exports = { createGuidanceController };