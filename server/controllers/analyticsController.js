import { analyticsService } from '../services/analyticsService.js';
import { successResponse } from '../utils/responseHandler.js';

export const getOverviewAnalytics = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const overview = await analyticsService.getOverview(machine_id);
    return successResponse(res, overview);
  } catch (err) {
    next(err);
  }
};

export const getResponseTimeAnalytics = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const responseTimes = await analyticsService.getResponseTimeDistribution(machine_id);
    return successResponse(res, responseTimes);
  } catch (err) {
    next(err);
  }
};

export const getAlertsAnalytics = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const alerts = await analyticsService.getAlertsAnalytics(machine_id);
    return successResponse(res, alerts);
  } catch (err) {
    next(err);
  }
};

export const getMachineStopsAnalytics = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const stops = await analyticsService.getMachineStops(machine_id);
    return successResponse(res, stops);
  } catch (err) {
    next(err);
  }
};

export const getPerformanceAnalytics = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    const performance = await analyticsService.getPerformanceMetrics(machine_id);
    return successResponse(res, performance);
  } catch (err) {
    next(err);
  }
};

export const recordPerformanceTest = async (req, res, next) => {
  try {
    const record = await analyticsService.recordPerformanceTest(req.body);
    return successResponse(res, record, 'Physical evaluation test record saved and calculated.', 201);
  } catch (err) {
    next(err);
  }
};
