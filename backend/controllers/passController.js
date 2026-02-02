import Pass from '../models/Pass.js';
import Visitor from '../models/Visitor.js';
import { generateQRCode, generateQRCodeDataURL, generatePDFBadge } from '../utils/qrCodeService.js';
import { sendPassIssuedEmail } from '../utils/emailService.js';

const generatePassNumber = () => {
  return 'PASS-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
};

export const issuePass = async (req, res, next) => {
  try {
    const { visitorId, appointmentId, validFrom, validUpto } = req.body;

    const visitor = await Visitor.findById(visitorId);
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    const passNumber = generatePassNumber();
    const qrData = JSON.stringify({
      passNumber,
      visitorName: `${visitor.firstName} ${visitor.lastName}`,
      visitorEmail: visitor.email,
      timestamp: new Date().toISOString()
    });

    // Generate QR code image and save to file
    const qrCodePath = await generateQRCode(passNumber, qrData);

    // Generate PDF Badge
    const pdfPath = await generatePDFBadge(
      passNumber,
      `${visitor.firstName} ${visitor.lastName}`,
      visitor.organizationName,
      hostEmployee?.fullName || 'Management',
      visitor.visitDate,
      validFrom || new Date(),
      validUpto || new Date(Date.now() + 24 * 60 * 60 * 1000),
      qrCodePath
    );

    // Create pass record
    const pass = await Pass.create({
      visitorId,
      appointmentId,
      passNumber,
      qrCode: qrData,
      qrCodeImage: qrCodePath,
      pdfBadge: pdfPath,
      issuedDate: new Date(),
      expiryDate: new Date(validUpto || Date.now() + 24 * 60 * 60 * 1000),
      validFrom: validFrom || new Date(),
      validUpto: validUpto || new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'active',
      issuedBy: req.user.id,
      hostEmployee: visitor.hostEmployee,
      visitorDetails: {
        firstName: visitor.firstName,
        lastName: visitor.lastName,
        email: visitor.email,
        phone: visitor.phone,
        purpose: visitor.purpose,
        organization: visitor.organizationName,
        photo: visitor.visitorPhoto
      }
    });

    // Update visitor status
    visitor.status = 'approved';
    visitor.approvalDate = new Date();
    await visitor.save();

    // Send email
    try {
      await sendPassIssuedEmail(
        visitor.email,
        `${visitor.firstName} ${visitor.lastName}`,
        passNumber,
        validUpto || new Date(Date.now() + 24 * 60 * 60 * 1000)
      );
    } catch (emailError) {
      console.error('Email error:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Pass issued successfully',
      data: pass
    });
  } catch (error) {
    next(error);
  }
};

export const getPassById = async (req, res, next) => {
  try {
    const pass = await Pass.findById(req.params.id)
      .populate('visitorId')
      .populate('issuedBy', 'fullName')
      .populate('hostEmployee', 'fullName email');

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    res.status(200).json({
      success: true,
      data: pass
    });
  } catch (error) {
    next(error);
  }
};

export const getPassByNumber = async (req, res, next) => {
  try {
    const pass = await Pass.findOne({ passNumber: req.params.passNumber })
      .populate('visitorId')
      .populate('issuedBy', 'fullName');

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    res.status(200).json({
      success: true,
      data: pass
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPasses = async (req, res, next) => {
  try {
    const { status, visitorId, issuedBy, startDate, endDate } = req.query;
    let query = {};

    if (status) query.status = status;
    if (visitorId) query.visitorId = visitorId;
    if (issuedBy) query.issuedBy = issuedBy;

    if (startDate && endDate) {
      query.issuedDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const passes = await Pass.find(query)
      .populate('visitorId', 'firstName lastName email phone')
      .populate('issuedBy', 'fullName')
      .sort({ issuedDate: -1 });

    res.status(200).json({
      success: true,
      count: passes.length,
      data: passes
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPass = async (req, res, next) => {
  try {
    const { passNumber } = req.body;

    const pass = await Pass.findOne({ passNumber })
      .populate('visitorId', 'firstName lastName email phone purpose');
    
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    if (pass.status === 'expired') {
      return res.status(400).json({
        success: false,
        message: 'Pass has expired'
      });
    }

    if (pass.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Pass has been cancelled'
      });
    }

    // Check expiry date
    if (new Date() > pass.expiryDate) {
      pass.status = 'expired';
      await pass.save();
      return res.status(400).json({
        success: false,
        message: 'Pass has expired'
      });
    }

    pass.numberOfScans += 1;
    pass.lastScannedAt = new Date();
    await pass.save();

    res.status(200).json({
      success: true,
      message: 'Pass verified successfully',
      data: pass
    });
  } catch (error) {
    next(error);
  }
};

export const cancelPass = async (req, res, next) => {
  try {
    const pass = await Pass.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Pass cancelled successfully',
      data: pass
    });
  } catch (error) {
    next(error);
  }
};

export const getPassesByVisitor = async (req, res, next) => {
  try {
    const passes = await Pass.find({ visitorId: req.params.visitorId })
      .sort({ issuedDate: -1 });

    res.status(200).json({
      success: true,
      count: passes.length,
      data: passes
    });
  } catch (error) {
    next(error);
  }
};
