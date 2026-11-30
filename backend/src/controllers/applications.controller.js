const {
  normalize,
  view,
  validationView,
  review: toReviewInput,
  guidance,
  displayStatus,
  internalStatus,
} = require('../compat');

function createApplicationsController(service) {
  return {
    create: (req, res) =>
      res.status(201).json(view(service.create(req.actor, normalize(req.body ?? {})))),

    list: (req, res) => {
      const limit = req.query.limit === undefined ? 100 : Number(req.query.limit);
      const status = internalStatus(req.query.status);
      const applications = service.list(req.actor, status, limit);
      res.json(applications.map(view));
    },

    get: (req, res) =>
      res.json(view(service.get(req.actor, req.params.id))),

    update: (req, res) =>
      res.json(view(service.update(req.actor, req.params.id, normalize(req.body)))),

    validate: (req, res) =>
      res.json(validationView(service.validate(req.actor, req.params.id))),

    submit: (req, res) =>
      res.json(view(service.submit(req.actor, req.params.id))),

    help: (req, res) =>
      res.json(
        guidance(service, req.actor, { ...req.body, applicationId: req.params.id })
      ),

    // Shared by POST /:id/review and PATCH /:id/status.
    review: (req, res) =>
      res.json(view(service.review(req.actor, req.params.id, toReviewInput(req.body)))),

    history: (req, res) => {
      const events = service.history(req.actor, req.params.id);
      res.json(events.map((event) => ({ ...event, action: displayStatus(event.action) })));
    },
  };
}

module.exports = { createApplicationsController };