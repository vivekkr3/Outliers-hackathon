const mongoose = require('mongoose');

const aiEventSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      default: 'GENERAL',
      index: true
    },
    provider: {
      type: String,
      required: true
    },
    responseMode: {
      type: String,
      enum: ['live', 'fallback'],
      required: true
    },
    responseStatus: {
      type: String,
      enum: ['success', 'error'],
      required: true
    },
    latency: {
      type: Number,
      default: 0
    },
    sanitizedEvent: {
      type: mongoose.Schema.Types.Mixed,
      required: true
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

module.exports = mongoose.model('AIEvent', aiEventSchema);
