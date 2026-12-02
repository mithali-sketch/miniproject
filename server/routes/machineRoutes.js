import { Router } from 'express';
import {
  getMachine,
  getMachineStatus,
  getMachineConfiguration,
  updateMachineConfiguration
} from '../controllers/machineController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { z } from 'zod';

const router = Router();

const configSchema = z.object({
  machine_id: z.string().optional(),
  warning_distance: z.number().positive('Warning distance must be positive'),
  restricted_distance: z.number().positive('Restricted distance must be positive'),
  normal_distance: z.number().positive().optional(),
  operating_state: z.enum(['ACTIVE', 'INACTIVE', 'MAINTENANCE']).optional()
});

router.get('/', authenticateUser, getMachine);
router.get('/status', authenticateUser, getMachineStatus);
router.get('/configuration', authenticateUser, getMachineConfiguration);

// Admin-only protected update endpoint
router.put('/configuration', authenticateUser, requireRole(['Admin']), validateRequest(configSchema), updateMachineConfiguration);

export default router;
