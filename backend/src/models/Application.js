const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    address: {
      type: String,
      trim: true,
      default: ''
    },
    serviceType: {
      type: String,
      enum: ['STANDARD', 'PREMIUM'],
      default: 'STANDARD',
      required: true
    },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'NEEDS_CORRECTION'],
      default: 'DRAFT',
      required: true,
      index: true
    },
    completenessScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    missingFields: {
      type: [String],
      default: []
    },
    missingDocuments: {
      type: [String],
      default: []
    },
    invalidFields: {
      type: [String],
      default: []
    },
    employeeFeedback: {
      type: String,
      default: ''
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    submittedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Virtual for attached documents
applicationSchema.virtual('documents', {
  ref: 'Document',
  localField: '_id',
  foreignField: 'applicationId'
});

applicationSchema.set('toObject', { virtuals: true });
applicationSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Application', applicationSchema);
