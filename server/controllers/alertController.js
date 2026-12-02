import { alertService } from '../services/alertService.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

export const getAlerts = async (req, res, next) => {
  try {
    const { severity, status, machine_id, limit, offset } = req.query;
    const result = await alertService.getAlerts({
      severity,
      status,
      machine_id,
      limit: limit ? parseInt(limit) : 50,
      offset: offset ? parseInt(offset) : 0
    });
    return successResponse(res, result.alerts, 'Alerts retrieved', 200);
  } catch (err) {
    next(err);
  }
};

export const getActiveAlerts = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const active = await alertService.getActiveAlerts(machine_id);
    return successResponse(res, active, 'Active safety alerts retrieved', 200);
  } catch (err) {
    next(err);
  }
};

export const updateAlertStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await alertService.updateStatus(id, status);
    if (!updated) return errorResponse(res, 'Alert not found', 404);

    return successResponse(res, updated, 'Alert status updated successfully.');
  } catch (err) {
    next(err);
  }
};
