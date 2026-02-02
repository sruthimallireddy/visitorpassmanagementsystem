import Appointment from '../models/Appointment.js';
import Visitor from '../models/Visitor.js';
import { sendAppointmentApprovalEmail } from '../utils/emailService.js';

export const createAppointment = async (req, res, next) => {
  try {
    const {
      visitorName, visitorEmail, visitorPhone, hostEmployee,
      purpose, numberOfGuests, appointmentDate, timeSlot, notes
    } = req.body;

    // Validation
    if (!visitorName || !visitorEmail || !visitorPhone || !hostEmployee || !purpose || !appointmentDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const appointment = await Appointment.create({
      visitorName,
      visitorEmail,
      visitorPhone,
      hostEmployee,
      purpose,
      numberOfGuests: numberOfGuests || 1,
      appointmentDate,
      timeSlot,
      notes,
      status: 'pending'
    });

    await appointment.populate('hostEmployee', 'fullName email phone');

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

export const getAllAppointments = async (req, res, next) => {
  try {
    const { status, hostEmployee, startDate, endDate } = req.query;
    let query = {};

    if (status) query.status = status;
    if (hostEmployee) query.hostEmployee = hostEmployee;

    if (startDate && endDate) {
      query.appointmentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const appointments = await Appointment.find(query)
      .populate('hostEmployee', 'fullName email phone')
      .populate('visitorDetails')
      .sort({ appointmentDate: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('hostEmployee', 'fullName email phone')
      .populate('visitorDetails');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

export const approveAppointment = async (req, res, next) => {
  try {
    const { approvalRemark } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = 'approved';
    appointment.approvalRemark = approvalRemark || '';
    appointment.notificationSent = true;
    appointment.notificationSentAt = new Date();
    await appointment.save();

    // Send email notification
    try {
      await sendAppointmentApprovalEmail(
        appointment.visitorEmail,
        appointment.visitorName,
        appointment.appointmentDate
      );
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Continue even if email fails
    }

    res.status(200).json({
      success: true,
      message: 'Appointment approved successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

export const rejectAppointment = async (req, res, next) => {
  try {
    const { approvalRemark } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      {
        status: 'rejected',
        approvalRemark: approvalRemark || 'Rejected'
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Appointment rejected successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentsByHost = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ hostEmployee: req.params.hostId })
      .sort({ appointmentDate: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ status: 'pending' })
      .populate('hostEmployee', 'fullName')
      .sort({ appointmentDate: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};
