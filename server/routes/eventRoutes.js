import { Router } from 'express';
import { getEvents } from '../controllers/eventController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authenticateUser, getEvents);

export default router;
