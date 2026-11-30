const Application = require('../models/Application');
const Document = require('../models/Document');
const ApplicationHistory = require('../models/ApplicationHistory');
const applicationService = require('../services/applicationService');
const { validateApplicationData } = require('../services/validationService');

exports.create = async (req, res, next) => {
  try {
    const app = await applicationService.createApplication(req.user._id, req.body);
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const query = {};

    // Customer can only see their own applications
    if (req.user.role !== 'EMPLOYEE') {
      query.userId = req.user._id;
    }

    if (req.query.status && req.query.status !== 'ALL') {
      query.status = req.query.status.toUpperCase();
    }

    const applications = await Application.find(query)
      .populate('documents')
      .sort({ updatedAt: -1 })
      .limit(Number(req.query.limit) || 100);

    res.json(applications);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

    const query = isObjectId ? { $or: [{ _id: id }, { applicationId: id }] } : { applicationId: id };
    const application = await Application.findOne(query).populate('documents');

    if (!application) {
      return res.status(404).json({
        message: 'Application not found.'
      });
    }

    // Ownership check for customers
    if (req.user.role !== 'EMPLOYEE' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({
        message: 'Unauthorized access to this application.'
      });
    }

    res.json(application);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const appToFind = await Application.findOne(isObjectId ? { $or: [{ _id: id }, { applicationId: id }] } : { applicationId: id });

    if (!appToFind) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const updated = await applicationService.updateApplication(appToFind._id, req.user._id, req.body, req.user.role);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.validate = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const application = await Application.findOne(isObjectId ? { $or: [{ _id: id }, { applicationId: id }] } : { applicationId: id });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const documents = await Document.find({ applicationId: application._id });
    const validation = validateApplicationData(application, documents);

    res.json(validation);
  } catch (err) {
    next(err);
  }
};

exports.submit = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const application = await Application.findOne(isObjectId ? { $or: [{ _id: id }, { applicationId: id }] } : { applicationId: id });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const submitted = await applicationService.submitApplication(application._id, req.user._id);
    res.json({
      message: 'Application submitted successfully for employee review.',
      application: submitted
    });
  } catch (err) {
    next(err);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const application = await Application.findOne(isObjectId ? { $or: [{ _id: id }, { applicationId: id }] } : { applicationId: id });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (req.user.role !== 'EMPLOYEE' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const history = await ApplicationHistory.find({ applicationId: application._id }).sort({ createdAt: 1 });
    res.json(history);
  } catch (err) {
    next(err);
  }
};

exports.review = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { action, feedback } = req.body;

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const application = await Application.findOne(isObjectId ? { $or: [{ _id: id }, { applicationId: id }] } : { applicationId: id });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const reviewed = await applicationService.reviewApplication(application._id, req.user._id, action, feedback);
    res.json(reviewed);
  } catch (err) {
    next(err);
  }
};
