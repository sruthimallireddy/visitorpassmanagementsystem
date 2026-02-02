import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    visitorName: {
      type: String,
      required: [true, 'Visitor name is required'],
      maxlength: 100
    },
    visitorEmail: {
      type: String,
      required: [true, 'Visitor email is required'],
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email'
      ]
    },
    visitorPhone: {
      type: String,
      required: [true, 'Visitor phone is required'],
      match: [/^[0-9]{10,15}$/, 'Please provide a valid phone number']
    },
    hostEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Host employee is required']
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      maxlength: 300
    },
    numberOfGuests: {
      type: Number,
      default: 1,
      min: 1
    },
    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required']
    },
    timeSlot: {
      type: String,
      default: null,
      enum: [null, '09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00', '16:00-17:00']
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed'],
      default: 'pending'
    },
    notes: {
      type: String,
      default: null,
      maxlength: 500
    },
    approvalRemark: {
      type: String,
      default: null,
      maxlength: 300
    },
    visitorDetails: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visitor',
      default: null
    },
    notificationSent: {
      type: Boolean,
      default: false
    },
    notificationSentAt: {
      type: Date,
      default: null
    },
    reminderSent: {
      type: Boolean,
      default: false
    },
    reminderSentAt: {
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
appointmentSchema.index({ hostEmployee: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ appointmentDate: 1 });

export default mongoose.model('Appointment', appointmentSchema);
