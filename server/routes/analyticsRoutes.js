import { Router } from 'express';
import {
  getOverviewAnalytics,
  getResponseTimeAnalytics,
  getAlertsAnalytics,
  getMachineStopsAnalytics,
  getPerformanceAnalytics,
  recordPerformanceTest
} from '../controllers/analyticsController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { z } from 'zod';

const router = Router();

const performanceTestSchema = z.object({
  machine_id: z.string().optional(),
  successful_restricted_detections: z.number().int().min(0),
  false_alarm_count: z.number().int().min(0),
  missed_detection_count: z.number().int().min(0),
  relay_activation_time_ms: z.number().min(0).nullable().optional(),
  successful_interlock_activations: z.number().int().min(0),
  total_interlock_attempts: z.number().int().min(0).optional(),
  evaluation_period: z.string().min(1).max(100),
  notes: z.string().max(500).optional()
});

router.get('/overview', authenticateUser, getOverviewAnalytics);
router.get('/response-time', authenticateUser, getResponseTimeAnalytics);
router.get('/alerts', authenticateUser, getAlertsAnalytics);
router.get('/machine-stops', authenticateUser, getMachineStopsAnalytics);
router.get('/performance', authenticateUser, getPerformanceAnalytics);
router.post('/performance', authenticateUser, validateRequest(performanceTestSchema), recordPerformanceTest);

export default router;
