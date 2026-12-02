import { Router } from 'express';
import {
  postSensorReading,
  getLatestReading,
  getReadingHistory
} from '../controllers/sensorController.js';
import { verifyDeviceApiKey, authenticateUser } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { z } from 'zod';

const router = Router();

const readingSchema = z.object({
  device_id: z.string().min(1, 'device_id is required'),
  machine_id: z.string().min(1, 'machine_id is required'),
  distance_cm: z.number().min(0, 'distance_cm must be a non-negative number'),
  detected_zone: z.enum(['NORMAL', 'WARNING', 'RESTRICTED', 'ERROR']).optional(),
  sensor_status: z.enum(['ACTIVE', 'NO_ECHO', 'TIMEOUT', 'DISCONNECTED']).optional(),
  timestamp: z.string().optional()
});

// ESP32 Telemetry Ingest Endpoint
router.post('/readings', verifyDeviceApiKey, validateRequest(readingSchema), postSensorReading);

// Dashboard Query Endpoints
router.get('/latest', authenticateUser, getLatestReading);
router.get('/history', authenticateUser, getReadingHistory);

export default router;
