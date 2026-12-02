import { Router } from 'express';
import { getDevices, getDeviceStatus } from '../controllers/deviceController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authenticateUser, getDevices);
router.get('/:id/status', authenticateUser, getDeviceStatus);

export default router;
