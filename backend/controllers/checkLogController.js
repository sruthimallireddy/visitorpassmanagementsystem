import CheckLog from '../models/CheckLog.js';
import Pass from '../models/Pass.js';
import Visitor from '../models/Visitor.js';

export const checkIn = async (req, res, next) => {
  try {
    const { passNumber, checkInGate } = req.body;

    if (!passNumber || !checkInGate) {
      return res.status(400).json({
        success: false,
        message: 'Pass number and check-in gate are required'
      });
    }

    const pass = await Pass.findOne({ passNumber });
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    const visitor = await Visitor.findById(pass.visitorId);
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    // Check if already checked in
    const existingCheckLog = await CheckLog.findOne({
      passId: pass._id,
      status: 'checked_in'
    });

    if (existingCheckLog) {
      return res.status(400).json({
        success: false,
        message: 'Visitor already checked in'
      });
    }

    const checkInTime = new Date();

    const checkLog = await CheckLog.create({
      visitorId: pass.visitorId,
      passId: pass._id,
      checkInTime,
      checkInGate,
      checkedInBy: req.user.id,
      visitorName: `${visitor.firstName} ${visitor.lastName}`,
      visitorEmail: visitor.email,
      purpose: visitor.purpose,
      hostEmployee: visitor.hostEmployee,
      status: 'checked_in'
    });

    // Update pass status
    if (pass.status === 'active') {
      pass.status = 'used';
      await pass.save();
    }

    // Update visitor status
    visitor.status = 'checked_in';
    await visitor.save();

    await checkLog.populate('checkedInBy', 'fullName');
    await checkLog.populate('hostEmployee', 'fullName');

    res.status(201).json({
      success: true,
      message: 'Visitor checked in successfully',
      data: checkLog
    });
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const { passNumber, checkOutGate, remarks } = req.body;

    if (!passNumber || !checkOutGate) {
      return res.status(400).json({
        success: false,
        message: 'Pass number and check-out gate are required'
      });
    }

    const pass = await Pass.findOne({ passNumber });
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    const checkLog = await CheckLog.findOne({
      passId: pass._id,
      status: 'checked_in'
    });

    if (!checkLog) {
      return res.status(400).json({
        success: false,
        message: 'No active check-in found for this visitor'
      });
    }

    const checkOutTime = new Date();
    const duration = Math.round((checkOutTime - checkLog.checkInTime) / (1000 * 60));

    checkLog.checkOutTime = checkOutTime;
    checkLog.checkOutGate = checkOutGate;
    checkLog.checkedOutBy = req.user.id;
    checkLog.status = 'checked_out';
    checkLog.remarks = remarks;
    checkLog.duration = duration;

    await checkLog.save();

    // Update visitor status
    const visitor = await Visitor.findById(pass.visitorId);
    if (visitor) {
      visitor.status = 'checked_out';
      await visitor.save();
    }

    await checkLog.populate('checkedOutBy', 'fullName');
    await checkLog.populate('hostEmployee', 'fullName');

    res.status(200).json({
      success: true,
      message: 'Visitor checked out successfully',
      data: checkLog
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCheckLogs = async (req, res, next) => {
  try {
    const { status, visitorId, startDate, endDate, checkInGate } = req.query;
    let query = {};

    if (status) query.status = status;
    if (visitorId) query.visitorId = visitorId;
    if (checkInGate) query.checkInGate = checkInGate;

    if (startDate && endDate) {
      query.checkInTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const checkLogs = await CheckLog.find(query)
      .populate('visitorId', 'firstName lastName email phone')
      .populate('passId', 'passNumber')
      .populate('checkedInBy', 'fullName')
      .populate('checkedOutBy', 'fullName')
      .populate('hostEmployee', 'fullName')
      .sort({ checkInTime: -1 });

    res.status(200).json({
      success: true,
      count: checkLogs.length,
      data: checkLogs
    });
  } catch (error) {
    next(error);
  }
};

export const getCheckLogById = async (req, res, next) => {
  try {
    const checkLog = await CheckLog.findById(req.params.id)
      .populate('visitorId')
      .populate('passId')
      .populate('checkedInBy', 'fullName')
      .populate('checkedOutBy', 'fullName')
      .populate('hostEmployee', 'fullName email');

    if (!checkLog) {
      return res.status(404).json({
        success: false,
        message: 'Check log not found'
      });
    }

    res.status(200).json({
      success: true,
      data: checkLog
    });
  } catch (error) {
    next(error);
  }
};

export const getActiveVisitors = async (req, res, next) => {
  try {
    const activeLogs = await CheckLog.find({ status: 'checked_in' })
      .populate('visitorId', 'firstName lastName email phone')
      .populate('hostEmployee', 'fullName')
      .sort({ checkInTime: -1 });

    res.status(200).json({
      success: true,
      count: activeLogs.length,
      data: activeLogs
    });
  } catch (error) {
    next(error);
  }
};

export const getVisitorHistory = async (req, res, next) => {
  try {
    const history = await CheckLog.find({ visitorId: req.params.visitorId })
      .populate('passId', 'passNumber')
      .sort({ checkInTime: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayLogs = await CheckLog.find({
      checkInTime: { $gte: today, $lt: tomorrow }
    });

    const stats = {
      totalCheckIns: todayLogs.filter(log => log.status === 'checked_in' || log.status === 'checked_out').length,
      totalCheckOuts: todayLogs.filter(log => log.status === 'checked_out').length,
      currentlyInside: await CheckLog.countDocuments({ status: 'checked_in' }),
      notCheckedOut: todayLogs.filter(log => log.status === 'checked_in').length
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
