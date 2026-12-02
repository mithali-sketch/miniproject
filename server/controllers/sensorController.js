import { sensorService } from '../services/sensorService.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

export const postSensorReading = async (req, res, next) => {
  try {
    const { device_id, machine_id, distance_cm, detected_zone, sensor_status, timestamp } = req.body;

    const result = await sensorService.ingestReading({
      device_id,
      machine_id,
      distance_cm,
      detected_zone,
      sensor_status,
      timestamp
    });

    return successResponse(res, result, 'Sensor telemetry processed and recorded successfully.', 201);
  } catch (err) {
    next(err);
  }
};

export const getLatestReading = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const reading = await sensorService.getLatestReading(machine_id);
    return successResponse(res, reading);
  } catch (err) {
    next(err);
  }
};

export const getReadingHistory = async (req, res, next) => {
  try {
    const { machine_id, startDate, endDate, limit } = req.query;
    const history = await sensorService.getReadingHistory({
      machine_id,
      startDate,
      endDate,
      limit: limit ? parseInt(limit) : 50
    });
    return successResponse(res, history);
  } catch (err) {
    next(err);
  }
};
