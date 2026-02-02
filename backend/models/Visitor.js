import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: 50
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: 50
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email'
      ]
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[0-9]{10,15}$/, 'Please provide a valid phone number']
    },
    organizationName: {
      type: String,
      default: null,
      maxlength: 150
    },
    purpose: {
      type: String,
      required: [true, 'Purpose of visit is required'],
      maxlength: 500
    },
    hostEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    visitorPhoto: {
      type: String,
      default: null
    },
    idProof: {
      type: String,
      default: null
    },
    idProofType: {
      type: String,
      enum: ['passport', 'aadhar', 'driving_license', 'pan', 'voter_id', 'other'],
      default: 'passport'
    },
    idProofNumber: {
      type: String,
      default: null,
      maxlength: 50
    },
    vehicleNumber: {
      type: String,
      default: null,
      maxlength: 20
    },
    address: {
      type: String,
      default: null,
      maxlength: 300
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'checked_in', 'checked_out', 'cancelled'],
      default: 'pending'
    },
    numberOfVisitors: {
      type: Number,
      default: 1,
      min: 1
    },
    visitDate: {
      type: Date,
      required: [true, 'Visit date is required']
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null
    },
    notes: {
      type: String,
      default: null,
      maxlength: 500
    },
    emergencyContact: {
      type: String,
      default: null,
      match: [/^[0-9]{10,15}$/, 'Please provide a valid phone number']
    },
    isPreRegistered: {
      type: Boolean,
      default: false
    },
    approvalDate: {
      type: Date,
      default: null
    },
    rejectionReason: {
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
visitorSchema.index({ email: 1 });
visitorSchema.index({ hostEmployee: 1 });
visitorSchema.index({ status: 1 });
visitorSchema.index({ visitDate: 1 });

export default mongoose.model('Visitor', visitorSchema);
