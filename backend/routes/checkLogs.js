import express from 'express';
import {
  checkIn,
  checkOut,
  getAllCheckLogs,
  getCheckLogById,
  getActiveVisitors,
  getVisitorHistory,
  getTodayStats
} from '../controllers/checkLogController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/check-in', authorize('admin', 'security'), checkIn);
router.post('/check-out', authorize('admin', 'security'), checkOut);
router.get('/', getAllCheckLogs);
router.get('/active', getActiveVisitors);
router.get('/stats/today', getTodayStats);
router.get('/:id', getCheckLogById);
router.get('/visitor/:visitorId', getVisitorHistory);

export default router;
