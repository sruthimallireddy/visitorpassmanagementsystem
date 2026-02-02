import express from 'express';
import multer from 'multer';
import {
  createVisitor,
  getAllVisitors,
  getVisitorById,
  updateVisitorStatus,
  updateVisitor,
  searchVisitors,
  getVisitorsByStatus
} from '../controllers/visitorController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/visitors/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files allowed'), false);
    }
  }
});

// Public registration route (no auth required)
router.post('/register', upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'idProof', maxCount: 1 }]), createVisitor);

// Protected routes (auth required)
router.use(authenticateToken);

router.post('/', upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'idProof', maxCount: 1 }]), createVisitor);
router.get('/', getAllVisitors);
router.get('/search/query', searchVisitors);
router.get('/:id', getVisitorById);
router.put('/:id', updateVisitor);
router.put('/:id/status', authorize('admin', 'security', 'employee'), updateVisitorStatus);
router.get('/status/:status', getVisitorsByStatus);

export default router;
