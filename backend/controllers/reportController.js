import Visitor from '../models/Visitor.js';
import Pass from '../models/Pass.js';
import CheckLog from '../models/CheckLog.js';
import Appointment from '../models/Appointment.js';
import xlsx from 'xlsx';

export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = {
      totalVisitors: await Visitor.countDocuments(),
      totalAppointments: await Appointment.countDocuments(),
      totalPasses: await Pass.countDocuments(),
      activeVisitors: await CheckLog.countDocuments({ status: 'checked_in' }),
      pendingAppointments: await Appointment.countDocuments({ status: 'pending' }),
      approvedAppointments: await Appointment.countDocuments({ status: 'approved' })
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const getVisitorReport = async (req, res, next) => {
  try {
    const { startDate, endDate, status } = req.query;
    let query = {};

    if (status) query.status = status;

    if (startDate && endDate) {
      query.visitDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const visitors = await Visitor.find(query)
      .populate('hostEmployee', 'fullName email')
      .sort({ visitDate: -1 });

    res.status(200).json({
      success: true,
      count: visitors.length,
      data: visitors
    });
  } catch (error) {
    next(error);
  }
};

export const getCheckLogReport = async (req, res, next) => {
  try {
    const { startDate, endDate, gate } = req.query;
    let query = {};

    if (gate) query.checkInGate = gate;

    if (startDate && endDate) {
      query.checkInTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const checkLogs = await CheckLog.find(query)
      .populate('visitorId', 'firstName lastName email phone')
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

export const exportVisitorsToExcel = async (req, res, next) => {
  try {
    const { startDate, endDate, status } = req.query;
    let query = {};

    if (status) query.status = status;

    if (startDate && endDate) {
      query.visitDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const visitors = await Visitor.find(query)
      .populate('hostEmployee', 'fullName')
      .lean();

    const data = visitors.map(visitor => ({
      'First Name': visitor.firstName,
      'Last Name': visitor.lastName,
      'Email': visitor.email,
      'Phone': visitor.phone,
      'Organization': visitor.organizationName,
      'Purpose': visitor.purpose,
      'Host': visitor.hostEmployee?.fullName,
      'Visit Date': new Date(visitor.visitDate).toLocaleDateString(),
      'Status': visitor.status,
      'ID Proof Type': visitor.idProofType
    }));

    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Visitors');

    const filename = `visitors_${new Date().getTime()}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    xlsx.write(workbook, { type: 'stream', stream: res });
  } catch (error) {
    next(error);
  }
};

export const exportCheckLogsToExcel = async (req, res, next) => {
  try {
    const { startDate, endDate, gate } = req.query;
    let query = {};

    if (gate) query.checkInGate = gate;

    if (startDate && endDate) {
      query.checkInTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const checkLogs = await CheckLog.find(query)
      .populate('visitorId', 'firstName lastName email')
      .populate('hostEmployee', 'fullName')
      .lean();

    const data = checkLogs.map(log => ({
      'Visitor Name': log.visitorName,
      'Email': log.visitorEmail,
      'Check-In Time': new Date(log.checkInTime).toLocaleString(),
      'Check-Out Time': log.checkOutTime ? new Date(log.checkOutTime).toLocaleString() : 'Not checked out',
      'Duration (minutes)': log.duration || 'N/A',
      'Check-In Gate': log.checkInGate,
      'Check-Out Gate': log.checkOutGate || 'N/A',
      'Purpose': log.purpose,
      'Host': log.hostEmployee?.fullName,
      'Status': log.status
    }));

    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Check Logs');

    const filename = `check_logs_${new Date().getTime()}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    xlsx.write(workbook, { type: 'stream', stream: res });
  } catch (error) {
    next(error);
  }
};

export const getDailyStats = async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const stats = [];

    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const checkIns = await CheckLog.countDocuments({
        checkInTime: { $gte: date, $lt: nextDate }
      });

      const checkOuts = await CheckLog.countDocuments({
        checkOutTime: { $gte: date, $lt: nextDate }
      });

      stats.push({
        date: date.toLocaleDateString(),
        checkIns,
        checkOuts
      });
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const getTopVisitors = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topVisitors = await CheckLog.aggregate([
      { $group: { _id: '$visitorId', visitCount: { $sum: 1 } } },
      { $sort: { visitCount: -1 } },
      { $limit: parseInt(limit) },
      { $lookup: { from: 'visitors', localField: '_id', foreignField: '_id', as: 'visitor' } },
      { $unwind: '$visitor' }
    ]);

    res.status(200).json({
      success: true,
      count: topVisitors.length,
      data: topVisitors
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeStats = async (req, res, next) => {
  try {
    const employeeStats = await Visitor.aggregate([
      { $group: { _id: '$hostEmployee', count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'employee' } },
      { $unwind: '$employee' },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: employeeStats
    });
  } catch (error) {
    next(error);
  }
};
