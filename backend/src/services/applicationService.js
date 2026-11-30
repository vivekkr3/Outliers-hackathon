const Application = require('../models/Application');
const Document = require('../models/Document');
const ApplicationHistory = require('../models/ApplicationHistory');
const { generateApplicationId } = require('../utils/generateApplicationId');
const { validateApplicationData } = require('./validationService');

async function recalculateApplicationCompleteness(applicationId) {
  const application = await Application.findById(applicationId);
  if (!application) throw new Error('Application not found');

  const documents = await Document.find({ applicationId });
  const validation = validateApplicationData(application, documents);

  application.completenessScore = validation.completenessScore;
  application.missingFields = validation.missingFields;
  application.missingDocuments = validation.missingDocuments;
  application.invalidFields = validation.invalidFields;

  await application.save();
  return { application, validation, documents };
}

async function createApplication(userId, data) {
  const applicationId = generateApplicationId();

  const application = new Application({
    applicationId,
    userId,
    fullName: data.fullName || '',
    email: data.email || '',
    phone: data.phone || '',
    address: data.address || '',
    serviceType: String(data.serviceType || 'STANDARD').toUpperCase(),
    status: 'DRAFT'
  });

  await application.save();

  // Initial completeness calculation
  const { application: updatedApp } = await recalculateApplicationCompleteness(application._id);

  await ApplicationHistory.create({
    applicationId: application._id,
    previousStatus: 'NONE',
    newStatus: 'DRAFT',
    changedBy: userId,
    actorRole: 'CUSTOMER',
    remarks: 'Application draft initialized.'
  });

  return updatedApp;
}

async function updateApplication(applicationId, userId, updateData, userRole = 'CUSTOMER') {
  const application = await Application.findById(applicationId);
  if (!application) throw new Error('Application not found');

  // Ownership check
  if (userRole !== 'EMPLOYEE' && String(application.userId) !== String(userId)) {
    const error = new Error('Unauthorized to modify this application');
    error.status = 403;
    throw error;
  }

  // Prevent modifying applications in final states (unless in NEEDS_CORRECTION or DRAFT)
  if (['APPROVED', 'REJECTED'].includes(application.status)) {
    const error = new Error(`Cannot modify application in ${application.status} status`);
    error.status = 400;
    throw error;
  }

  if (updateData.fullName !== undefined) application.fullName = updateData.fullName;
  if (updateData.email !== undefined) application.email = updateData.email;
  if (updateData.phone !== undefined) application.phone = updateData.phone;
  if (updateData.address !== undefined) application.address = updateData.address;
  if (updateData.serviceType !== undefined) {
    application.serviceType = String(updateData.serviceType).toUpperCase();
  }

  await application.save();
  const { application: updated } = await recalculateApplicationCompleteness(application._id);
  return updated;
}

async function submitApplication(applicationId, userId) {
  const application = await Application.findById(applicationId);
  if (!application) {
    const error = new Error('Application not found');
    error.status = 404;
    throw error;
  }

  if (String(application.userId) !== String(userId)) {
    const error = new Error('Unauthorized to submit this application');
    error.status = 403;
    throw error;
  }

  const { validation } = await recalculateApplicationCompleteness(applicationId);

  // Business rule: Incomplete applications cannot be submitted
  if (!validation.isComplete || validation.completenessScore < 100) {
    const error = new Error('Cannot submit incomplete application. All mandatory fields and documents are required.');
    error.status = 400;
    error.validation = validation;
    throw error;
  }

  const previousStatus = application.status;
  application.status = 'SUBMITTED';
  application.submittedAt = new Date();
  await application.save();

  await ApplicationHistory.create({
    applicationId: application._id,
    previousStatus,
    newStatus: 'SUBMITTED',
    changedBy: userId,
    actorRole: 'CUSTOMER',
    remarks: 'Application submitted for compliance review.'
  });

  return application;
}

async function reviewApplication(applicationId, reviewerId, action, feedback = '') {
  const application = await Application.findById(applicationId);
  if (!application) {
    const error = new Error('Application not found');
    error.status = 404;
    throw error;
  }

  const previousStatus = application.status;
  let newStatus = previousStatus;

  switch (action) {
    case 'APPROVE':
      if (application.completenessScore < 100) {
        const error = new Error('Cannot approve an incomplete application.');
        error.status = 400;
        throw error;
      }
      newStatus = 'APPROVED';
      break;

    case 'REJECT':
      newStatus = 'REJECTED';
      break;

    case 'REQUEST_CORRECTION':
      newStatus = 'NEEDS_CORRECTION';
      break;

    case 'SET_UNDER_REVIEW':
      newStatus = 'UNDER_REVIEW';
      break;

    default:
      const error = new Error(`Invalid review action: ${action}`);
      error.status = 400;
      throw error;
  }

  application.status = newStatus;
  application.employeeFeedback = feedback;
  application.reviewedBy = reviewerId;
  await application.save();

  await ApplicationHistory.create({
    applicationId: application._id,
    previousStatus,
    newStatus,
    changedBy: reviewerId,
    actorRole: 'EMPLOYEE',
    remarks: feedback || `Application status transitioned to ${newStatus}`
  });

  return application;
}

module.exports = {
  recalculateApplicationCompleteness,
  createApplication,
  updateApplication,
  submitApplication,
  reviewApplication
};
