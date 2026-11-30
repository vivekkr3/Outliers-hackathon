const aiService = require('../services/aiService');

exports.getGuidance = async (req, res, next) => {
  try {
    const applicationId = req.body.applicationId || 'GENERAL';
    const guidance = await aiService.getApplicationGuidance(req.body, applicationId);
    res.json(guidance);
  } catch (err) {
    next(err);
  }
};

exports.chat = async (req, res, next) => {
  try {
    const { applicationId = 'GENERAL', message, context = {} } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Question message is required.' });
    }

    const response = await aiService.answerCustomerQuery(applicationId, message.trim(), context);
    res.json(response);
  } catch (err) {
    next(err);
  }
};
