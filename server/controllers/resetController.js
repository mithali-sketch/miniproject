import { db } from '../config/database.js';
import { machineService } from '../services/machineService.js';
import { alertService } from '../services/alertService.js';
import { broadcastTelemetry } from '../services/websocketService.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

export const getResetHistory = async (req, res, next) => {
  try {
    const { machine_id } = req.query;
    let logs = await db.find('reset_logs');

    if (machine_id) {
      const machine = await machineService.getMachine(machine_id);
      if (machine) {
        logs = logs.filter(l => l.machine_id === machine.machine_id);
      }
    }

    logs.sort((a, b) => new Date(b.reset_timestamp) - new Date(a.reset_timestamp));
    return successResponse(res, logs, 'Reset audit logs retrieved.');
  } catch (err) {
    next(err);
  }
};

export const postResetRequest = async (req, res, next) => {
  try {
    const {
      machine_id,
      operator_name,
      reset_source = 'DASHBOARD',
      reset_action,
      distance_cm
    } = req.body;

    const operatorId = req.user?.id || 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';

    const machine = await machineService.getMachine(machine_id);
    if (!machine) return errorResponse(res, 'Machine not found.', 404);

    // Get latest distance reading (or hardware-reported distance if sent by ESP32 button)
    const readings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    const latestReading = readings[0] || null;
    const currentDistance = distance_cm !== undefined
      ? Number(distance_cm)
      : (latestReading ? Number(latestReading.distance_cm) : 100.0);
    const sensorStatus = latestReading ? latestReading.sensor_status : 'ACTIVE';
    const restrictedThreshold = Number(machine.restricted_distance);

    const actionLabel = reset_action || (
      reset_source === 'PHYSICAL_BUTTON' ? 'Reset button pressed' : 'Dashboard reset requested'
    );

    // CRITICAL SAFETY INTERLOCK VALIDATION:
    // A reset request must NEVER bypass the physical hardware safety interlock!
    if (sensorStatus !== 'ACTIVE') {
      const condition = `Sensor fault active (${sensorStatus}). Perimeter safety unverified.`;
      const log = await db.insert('reset_logs', {
        machine_id: machine.machine_id,
        operator_id: operatorId,
        reset_action: actionLabel,
        reset_source,
        safety_condition: condition,
        reset_status: 'REJECTED',
        reset_timestamp: new Date().toISOString()
      });

      return errorResponse(
        res,
        `RESET REJECTED: Ultrasonic sensor status is ${sensorStatus}. Cannot verify safe perimeter.`,
        400,
        'RESET_INHIBITED_SENSOR_FAULT',
        { log_id: log.reset_id, sensor_status: sensorStatus }
      );
    }

    if (currentDistance <= restrictedThreshold) {
      const condition = `Hazard present in restricted perimeter (${currentDistance} cm <= ${restrictedThreshold} cm)`;

      const log = await db.insert('reset_logs', {
        machine_id: machine.machine_id,
        operator_id: operatorId,
        reset_action: actionLabel,
        reset_source,
        safety_condition: condition,
        reset_status: 'REJECTED',
        reset_timestamp: new Date().toISOString()
      });

      await alertService.createAlert({
        machine_id: machine.machine_id,
        alert_type: 'Reset rejected',
        severity: 'WARNING',
        description: `${actionLabel} (${reset_source}) rejected: worker still inside restricted zone (${currentDistance} cm).`
      });

      return errorResponse(
        res,
        `RESET REJECTED: Safety condition not satisfied. Worker is inside restricted hazard zone (${currentDistance} cm <= ${restrictedThreshold} cm). Evacuate zone before resetting.`,
        400,
        'RESET_INHIBITED_HAZARD_PRESENT',
        { log_id: log.reset_id, current_distance: currentDistance, restricted_threshold: restrictedThreshold }
      );
    }

    // Safety condition satisfied: Accept reset
    const condition = `Perimeter verified clear (${currentDistance} cm > ${restrictedThreshold} cm). Reset permitted.`;

    const log = await db.insert('reset_logs', {
      machine_id: machine.machine_id,
      operator_id: operatorId,
      reset_action: actionLabel,
      reset_source,
      safety_condition: condition,
      reset_status: 'ACCEPTED',
      reset_timestamp: new Date().toISOString()
    });

    // Category 4: Record Interlocked -> Reset permitted -> Running lifecycle
    if (machine.machine_status === 'INTERLOCKED' || machine.machine_status === 'STOPPED') {
      await machineService.transitionStatus(
        machine.machine_id,
        'RESET_PERMITTED',
        `Manual reset accepted via ${reset_source} (${req.user?.email || operator_name || 'Authorized Operator'}).`,
        'Manual reset accepted'
      );
    }

    await machineService.transitionStatus(
      machine.machine_id,
      'RUNNING',
      `Machine restarted safely after verified perimeter clearance (${currentDistance} cm).`,
      'Machine restarted'
    );

    await alertService.createAlert({
      machine_id: machine.machine_id,
      alert_type: 'Manual reset accepted',
      severity: 'INFO',
      description: `Safety interlock reset accepted (${reset_source}). Machine restarted to RUNNING.`,
      alert_status: 'RESOLVED'
    });

    const updatedMachine = await machineService.getMachine(machine.machine_id);

    broadcastTelemetry({
      event: 'MACHINE_RESET_ACCEPTED',
      machine: updatedMachine,
      reset_log: log
    });

    return successResponse(res, {
      reset_id: log.reset_id,
      reset_action: log.reset_action,
      reset_source: log.reset_source,
      reset_status: log.reset_status,
      machine_status: updatedMachine.machine_status,
      safety_condition: condition
    }, 'Manual reset accepted. Machine restarted.');
  } catch (err) {
    next(err);
  }
};
