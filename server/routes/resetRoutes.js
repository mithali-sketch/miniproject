import { Router } from 'express';
import { getResetHistory, postResetRequest } from '../controllers/resetController.js';
import { authenticateUser, verifyDeviceApiKey } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/history', authenticateUser, getResetHistory);
router.post('/request', authenticateUser, postResetRequest);

// Dedicated hardware endpoint for ESP32 physical reset push-button reporting
router.post('/physical', verifyDeviceApiKey, (req, res, next) => {
  req.body = {
    ...req.body,
    reset_source: 'PHYSICAL_BUTTON',
    reset_action: req.body?.reset_action || 'Reset button pressed'
  };
  return postResetRequest(req, res, next);
});

export default router;
