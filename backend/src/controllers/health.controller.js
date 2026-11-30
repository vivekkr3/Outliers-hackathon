function createHealthController() {
  return {
    get: (_req, res) =>
      res.json({
        status: 'ok',
        project: 'OnboardIQ',
        identity: 'simulated',
        ai: 'local-naive-bayes',
      }),
  };
}

module.exports = { createHealthController };