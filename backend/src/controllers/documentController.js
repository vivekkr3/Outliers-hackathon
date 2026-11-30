const Application = require('../models/Application');
const Document = require('../models/Document');
const { uploadToCloudinary, generateSignedDownloadUrl, deleteFromCloudinary } = require('../services/cloudinaryService');
const { recalculateApplicationCompleteness } = require('../services/applicationService');

exports.upload = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    const documentType = req.body.documentType;

    if (!req.file) {
      return res.status(400).json({ message: 'No document file provided.' });
    }

    if (!['IDENTITY_PROOF', 'ADDRESS_PROOF', 'INCOME_PROOF'].includes(documentType)) {
      return res.status(400).json({ message: 'Invalid document type.' });
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(applicationId);
    const application = await Application.findOne(
      isObjectId ? { $or: [{ _id: applicationId }, { applicationId }] } : { applicationId }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    // Ownership check
    if (req.user.role !== 'EMPLOYEE' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }

    // If an existing document of this type exists, clean it up to prevent orphaned assets
    const existingDoc = await Document.findOne({ applicationId: application._id, documentType });
    if (existingDoc) {
      try {
        await deleteFromCloudinary(existingDoc.cloudinaryPublicId, existingDoc.resourceType);
        await Document.findByIdAndDelete(existingDoc._id);
      } catch (cleanErr) {
        console.warn('Could not clean up previous document asset:', cleanErr.message);
      }
    }

    // Upload to authenticated Cloudinary storage
    const uploadResult = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);

    // Save document metadata in MongoDB
    const document = new Document({
      applicationId: application._id,
      documentType,
      originalName: req.file.originalname,
      cloudinaryPublicId: uploadResult.publicId,
      cloudinaryAssetId: uploadResult.assetId,
      resourceType: uploadResult.resourceType,
      deliveryType: uploadResult.deliveryType,
      format: uploadResult.format,
      fileSize: uploadResult.bytes
    });

    await document.save();

    // Authoritative completeness recalculation
    const { application: updatedApp } = await recalculateApplicationCompleteness(application._id);

    res.status(201).json({
      message: 'Document uploaded successfully to Cloudinary.',
      document,
      completenessScore: updatedApp.completenessScore
    });
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(applicationId);
    const application = await Application.findOne(
      isObjectId ? { $or: [{ _id: applicationId }, { applicationId }] } : { applicationId }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (req.user.role !== 'EMPLOYEE' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }

    const documents = await Document.find({ applicationId: application._id }).sort({ createdAt: -1 });
    res.json(documents);
  } catch (err) {
    next(err);
  }
};

exports.getDownloadUrl = async (req, res, next) => {
  try {
    const { id: applicationId, documentId } = req.params;

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(applicationId);
    const application = await Application.findOne(
      isObjectId ? { $or: [{ _id: applicationId }, { applicationId }] } : { applicationId }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (req.user.role !== 'EMPLOYEE' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }

    const document = await Document.findOne({ _id: documentId, applicationId: application._id });
    if (!document) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    // Time-limited signed URL valid for 5 minutes (300 seconds)
    const downloadUrl = generateSignedDownloadUrl(document.cloudinaryPublicId, document.resourceType, document.format, 300);

    res.json({
      downloadUrl,
      expiresIn: 300
    });
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const { id: applicationId, documentId } = req.params;

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(applicationId);
    const application = await Application.findOne(
      isObjectId ? { $or: [{ _id: applicationId }, { applicationId }] } : { applicationId }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (req.user.role !== 'EMPLOYEE' && String(application.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }

    const document = await Document.findOne({ _id: documentId, applicationId: application._id });
    if (!document) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    await deleteFromCloudinary(document.cloudinaryPublicId, document.resourceType);
    await Document.findByIdAndDelete(document._id);

    // Recalculate completeness
    const { application: updatedApp } = await recalculateApplicationCompleteness(application._id);

    res.json({
      message: 'Document deleted successfully.',
      completenessScore: updatedApp.completenessScore
    });
  } catch (err) {
    next(err);
  }
};
