import express from 'express';
import fs from 'fs';
import path from 'path';
import {
  issuePass,
  getPassById,
  getPassByNumber,
  getAllPasses,
  verifyPass,
  cancelPass,
  getPassesByVisitor
} from '../controllers/passController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public endpoint - no authentication required
router.post('/verify', verifyPass);

// All other endpoints require authentication
router.use(authenticateToken);

router.post('/issue', authorize('admin', 'security'), issuePass);
router.get('/', getAllPasses);
router.get('/:id', getPassById);
router.get('/number/:passNumber', getPassByNumber);
router.get('/visitor/:visitorId', getPassesByVisitor);
router.put('/:id/cancel', authorize('admin', 'security'), cancelPass);

// QR Code download endpoint
router.get('/:id/qrcode', async (req, res, next) => {
  try {
    const Pass = (await import('../models/Pass.js')).default;
    const pass = await Pass.findById(req.params.id);
    
    if (!pass || !pass.qrCodeImage) {
      return res.status(404).json({ success: false, message: 'QR code not found' });
    }

    const filePath = path.join(process.cwd(), 'uploads', pass.qrCodeImage.replace('/uploads/', ''));
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'QR code file not found' });
    }

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="qr-${pass.passNumber}.png"`);
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});

// PDF Badge download endpoint
router.get('/:id/pdf', async (req, res, next) => {
  try {
    const Pass = (await import('../models/Pass.js')).default;
    const pass = await Pass.findById(req.params.id);
    
    if (!pass || !pass.pdfBadge) {
      return res.status(404).json({ success: false, message: 'PDF badge not found' });
    }

    const filePath = path.join(process.cwd(), 'uploads', pass.pdfBadge.replace('/uploads/', ''));
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'PDF file not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${pass.passNumber}.pdf"`);
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});

export default router;
