import express from 'express';
import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  approveAppointment,
  rejectAppointment,
  cancelAppointment,
  getAppointmentsByHost,
  getPendingAppointments
} from '../controllers/appointmentController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', createAppointment);
router.get('/', getAllAppointments);
router.get('/pending', getPendingAppointments);
router.get('/:id', getAppointmentById);
router.put('/:id/approve', authorize('admin', 'employee'), approveAppointment);
router.put('/:id/reject', authorize('admin', 'employee'), rejectAppointment);
router.put('/:id/cancel', cancelAppointment);
router.get('/host/:hostId', getAppointmentsByHost);

export default router;
