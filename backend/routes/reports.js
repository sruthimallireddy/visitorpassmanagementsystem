import express from 'express';
import {
  getDashboardStats,
  getVisitorReport,
  getCheckLogReport,
  exportVisitorsToExcel,
  exportCheckLogsToExcel,
  getDailyStats,
  getTopVisitors,
  getEmployeeStats
} from '../controllers/reportController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/dashboard/stats', getDashboardStats);
router.get('/visitors', authorize('admin', 'security'), getVisitorReport);
router.get('/check-logs', authorize('admin', 'security'), getCheckLogReport);
router.get('/daily-stats', authorize('admin', 'security'), getDailyStats);
router.get('/top-visitors', authorize('admin', 'security'), getTopVisitors);
router.get('/employee-stats', authorize('admin'), getEmployeeStats);
router.get('/export/visitors', authorize('admin', 'security'), exportVisitorsToExcel);
router.get('/export/check-logs', authorize('admin', 'security'), exportCheckLogsToExcel);

export default router;
