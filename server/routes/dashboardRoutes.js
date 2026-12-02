import { Router } from 'express';
import { getDashboardOverview } from '../controllers/dashboardController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/dashboard/overview
router.get('/overview', authenticateUser, getDashboardOverview);

export default router;
