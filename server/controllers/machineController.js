import { machineService } from '../services/machineService.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

export const getMachine = async (req, res, next) => {
  try {
    const { id } = req.query;
    const machine = await machineService.getMachine(id);
    if (!machine) return errorResponse(res, 'Machine not found', 404);
    return successResponse(res, machine);
  } catch (err) {
    next(err);
  }
};

export const getMachineStatus = async (req, res, next) => {
  try {
    const { id } = req.query;
    const status = await machineService.getStatus(id);
    return successResponse(res, status);
  } catch (err) {
    next(err);
  }
};

export const getMachineConfiguration = async (req, res, next) => {
  try {
    const { id } = req.query;
    const config = await machineService.getConfiguration(id);
    return successResponse(res, config);
  } catch (err) {
    next(err);
  }
};

export const updateMachineConfiguration = async (req, res, next) => {
  try {
    const { machine_id, warning_distance, restricted_distance, normal_distance, operating_state } = req.body;

    const updated = await machineService.updateConfiguration(machine_id, {
      warning_distance,
      restricted_distance,
      normal_distance,
      operating_state
    });

    return successResponse(res, updated, 'Safety thresholds successfully configured and synced.');
  } catch (err) {
    next(err);
  }
};
