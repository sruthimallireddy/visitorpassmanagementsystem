import express from 'express';
import { register, login, verify, getCurrentUser } from '../controllers/authController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify', verify);
router.get('/me', getCurrentUser);

export default router;
