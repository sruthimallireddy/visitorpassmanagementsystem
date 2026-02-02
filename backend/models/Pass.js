import mongoose from 'mongoose';

const passSchema = new mongoose.Schema(
  {
    visitorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visitor',
      required: [true, 'Visitor ID is required']
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null
    },
    passNumber: {
      type: String,
      unique: true,
      required: [true, 'Pass number is required'],
      index: true
    },
    qrCode: {
      type: String,
      required: [true, 'QR code data is required']
    },
    qrCodeImage: {
      type: String,
      default: null
    },
    pdfBadge: {
      type: String,
      default: null
    },
    issuedDate: {
      type: Date,
      default: Date.now
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required']
    },
    validFrom: {
      type: Date,
      required: [true, 'Valid from date is required']
    },
    validUpto: {
      type: Date,
      required: [true, 'Valid upto date is required']
    },
    status: {
      type: String,
      enum: ['active', 'used', 'expired', 'cancelled'],
      default: 'active'
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Issued by user is required']
    },
    hostEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Host employee is required']
    },
    visitorDetails: {
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      purpose: String,
      organization: String,
      photo: String
    },
    numberOfScans: {
      type: Number,
      default: 0
    },
    lastScannedAt: {
      type: Date,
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
passSchema.index({ passNumber: 1 });
passSchema.index({ visitorId: 1 });
passSchema.index({ status: 1 });
passSchema.index({ issuedDate: 1 });

export default mongoose.model('Pass', passSchema);
