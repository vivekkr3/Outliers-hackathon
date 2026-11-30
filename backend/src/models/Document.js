const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true
    },
    documentType: {
      type: String,
      enum: ['IDENTITY_PROOF', 'ADDRESS_PROOF', 'INCOME_PROOF'],
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    cloudinaryPublicId: {
      type: String,
      required: true
    },
    cloudinaryAssetId: {
      type: String,
      default: ''
    },
    resourceType: {
      type: String,
      default: 'image'
    },
    deliveryType: {
      type: String,
      default: 'authenticated'
    },
    format: {
      type: String,
      default: ''
    },
    fileSize: {
      type: Number,
      default: 0
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Document', documentSchema);
