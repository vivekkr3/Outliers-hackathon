const Application = require('../models/Application');

exports.getStats = async (req, res, next) => {
  try {
    const [total, submitted, underReview, approved, rejected, needsCorrection, draft] = await Promise.all([
      Application.countDocuments({}),
      Application.countDocuments({ status: 'SUBMITTED' }),
      Application.countDocuments({ status: 'UNDER_REVIEW' }),
      Application.countDocuments({ status: 'APPROVED' }),
      Application.countDocuments({ status: 'REJECTED' }),
      Application.countDocuments({ status: 'NEEDS_CORRECTION' }),
      Application.countDocuments({ status: 'DRAFT' })
    ]);

    res.json({
      total,
      pending: submitted + underReview,
      submitted,
      underReview,
      approved,
      rejected,
      needsCorrection,
      draft
    });
  } catch (err) {
    next(err);
  }
};
