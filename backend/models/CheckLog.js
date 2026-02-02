import mongoose from 'mongoose';

const checkLogSchema = new mongoose.Schema(
  {
    visitorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visitor',
      required: [true, 'Visitor ID is required']
    },
    passId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pass',
      required: [true, 'Pass ID is required']
    },
    checkInTime: {
      type: Date,
      default: null
    },
    checkOutTime: {
      type: Date,
      default: null
    },
    checkInGate: {
      type: String,
      default: null,
      maxlength: 50
    },
    checkOutGate: {
      type: String,
      default: null,
      maxlength: 50
    },
    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Checked in by user is required']
    },
    checkedOutBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    visitorName: {
      type: String,
      maxlength: 100
    },
    visitorEmail: {
      type: String,
      default: null
    },
    purpose: {
      type: String,
      maxlength: 300
    },
    hostEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['checked_in', 'checked_out', 'exited_without_checkout'],
      default: 'checked_in'
    },
    remarks: {
      type: String,
      default: null,
      maxlength: 500
    },
    duration: {
      type: Number,
      default: null // in minutes
    },
    checkInPhoto: {
      type: String,
      default: null
    },
    checkOutPhoto: {
      type: String,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Index for faster queries
checkLogSchema.index({ visitorId: 1 });
checkLogSchema.index({ passId: 1 });
checkLogSchema.index({ status: 1 });
checkLogSchema.index({ checkInTime: 1 });
checkLogSchema.index({ checkInGate: 1 });

export default mongoose.model('CheckLog', checkLogSchema);
