// The dashboard exposes both snake_case and camelCase status keys,
// plus 'correction' as the display name for 'needs_changes'.
function toDashboardView(dashboard) {
  const counts = dashboard.by_status;
  return {
    ...dashboard,
    by_status: { ...counts, correction: counts.needs_changes },
    byStatus: {
      draft: counts.draft,
      submitted: counts.submitted,
      correction: counts.needs_changes,
      approved: counts.approved,
      rejected: counts.rejected,
    },
  };
}

function createDashboardController(service) {
  return {
    get: (req, res) => res.json(toDashboardView(service.dashboard(req.actor))),
  };
}

module.exports = { createDashboardController };