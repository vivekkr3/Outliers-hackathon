const mongoose = require('mongoose');

const applicationHistorySchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true
    },
    previousStatus: {
      type: String,
      default: 'DRAFT'
    },
    newStatus: {
      type: String,
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    actorRole: {
      type: String,
      enum: ['CUSTOMER', 'EMPLOYEE', 'SYSTEM'],
      default: 'CUSTOMER'
    },
    remarks: {
      type: String,
      default: ''
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false
  }
);

module.exports = mongoose.model('ApplicationHistory', applicationHistorySchema);
