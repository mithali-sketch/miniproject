import { Router } from 'express';
import {
  getAlerts,
  getActiveAlerts,
  updateAlertStatus
} from '../controllers/alertController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { z } from 'zod';

const router = Router();

const statusSchema = z.object({
  status: z.enum(['ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'])
});

router.get('/', authenticateUser, getAlerts);
router.get('/active', authenticateUser, getActiveAlerts);
router.patch('/:id/status', authenticateUser, validateRequest(statusSchema), updateAlertStatus);

export default router;
