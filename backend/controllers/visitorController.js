import Visitor from '../models/Visitor.js';
import Appointment from '../models/Appointment.js';
import { sendAppointmentApprovalEmail } from '../utils/emailService.js';

export const createVisitor = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, phone, organizationName, purpose,
      idProofType, idProofNumber, vehicleNumber,
      address, visitDate, notes, emergencyContact
    } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !phone || !visitDate || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Handle file uploads
    let photoPath = null;
    let idProofPath = null;

    if (req.files) {
      if (req.files.photo && req.files.photo[0]) {
        photoPath = `/uploads/visitors/${req.files.photo[0].filename}`;
      }
      if (req.files.idProof && req.files.idProof[0]) {
        idProofPath = `/uploads/visitors/${req.files.idProof[0].filename}`;
      }
    }

    const visitor = await Visitor.create({
      firstName,
      lastName,
      email,
      phone,
      organizationName,
      purpose,
      visitorPhoto: photoPath,
      idProofImage: idProofPath,
      idProofType,
      idProofNumber,
      vehicleNumber,
      address,
      visitDate,
      notes,
      emergencyContact,
      status: 'pending',
      isPreRegistered: true
    });

    res.status(201).json({
      success: true,
      message: 'Visitor registered successfully',
      data: visitor
    });
  } catch (error) {
    next(error);
  }
};

export const getAllVisitors = async (req, res, next) => {
  try {
    const { status, startDate, endDate, search } = req.query;
    let query = {};

    if (status) query.status = status;

    if (startDate && endDate) {
      query.visitDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const visitors = await Visitor.find(query)
      .populate('hostEmployee', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: visitors.length,
      data: visitors
    });
  } catch (error) {
    next(error);
  }
};

export const getVisitorById = async (req, res, next) => {
  try {
    const visitor = await Visitor.findById(req.params.id)
      .populate('hostEmployee', 'fullName email phone');

    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    res.status(200).json({
      success: true,
      data: visitor
    });
  } catch (error) {
    next(error);
  }
};

export const updateVisitorStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected', 'checked_in', 'checked_out', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    visitor.status = status;
    if (status === 'approved') {
      visitor.approvalDate = new Date();
    } else if (status === 'rejected') {
      visitor.rejectionReason = rejectionReason || 'Rejected by admin';
    }

    await visitor.save();

    res.status(200).json({
      success: true,
      message: 'Visitor status updated successfully',
      data: visitor
    });
  } catch (error) {
    next(error);
  }
};

export const updateVisitor = async (req, res, next) => {
  try {
    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Visitor updated successfully',
      data: visitor
    });
  } catch (error) {
    next(error);
  }
};

export const searchVisitors = async (req, res, next) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const results = await Visitor.find({
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } }
      ]
    }).populate('hostEmployee', 'fullName email');

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

export const getVisitorsByStatus = async (req, res, next) => {
  try {
    const { status } = req.params;
    const validStatuses = ['pending', 'approved', 'rejected', 'checked_in', 'checked_out', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const visitors = await Visitor.find({ status })
      .populate('hostEmployee', 'fullName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: visitors.length,
      data: visitors
    });
  } catch (error) {
    next(error);
  }
};
