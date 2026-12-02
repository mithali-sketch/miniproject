import { db } from '../config/database.js';
import { machineService } from '../services/machineService.js';
import { alertService } from '../services/alertService.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

export const getDashboardOverview = async (req, res, next) => {
  try {
    const machine = await machineService.getMachine();
    if (!machine) {
      return errorResponse(res, 'No monitored machines found.', 404);
    }

    // Get latest sensor reading
    const readings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    const latestReading = readings[0] || null;

    // Get ESP32 device status
    const devices = await db.find('devices', { machine_id: machine.machine_id });
    const device = devices[0] || null;

    // Check device connection freshness (within last 20 seconds)
    let isDeviceOnline = false;
    if (device && device.last_seen) {
      const elapsedMs = Date.now() - new Date(device.last_seen).getTime();
      isDeviceOnline = elapsedMs < 20000 && device.device_status === 'CONNECTED';
    }

    // Active Alerts
    const activeAlerts = await alertService.getActiveAlerts(machine.machine_id);

    // Total machine stops
    const events = await db.find('machine_events', { machine_id: machine.machine_id });
    const totalStops = events.filter(e => e.current_status === 'STOPPED' || e.current_status === 'INTERLOCKED').length;

    const currentZone = machine.current_zone || (latestReading ? latestReading.detected_zone : 'NORMAL');

    // Compose required overview object
    const overview = {
      machine: {
        machine_id: machine.machine_id,
        machine_code: machine.machine_code,
        machine_name: machine.machine_name,
        machine_status: machine.machine_status,
        current_zone: currentZone,
        operating_state: machine.operating_state,
        last_updated: machine.updated_at
      },
      current_distance_cm: latestReading ? Number(latestReading.distance_cm) : 100.0,
      current_safety_zone: currentZone,
      esp32_device: {
        device_id: device ? device.device_id : null,
        device_code: device ? device.device_code : 'ESP32-001',
        connected_machine: machine.machine_code,
        device_status: isDeviceOnline ? 'CONNECTED' : (device?.device_status || 'DISCONNECTED'),
        sensor_status: device ? device.sensor_status : 'ACTIVE',
        is_online: isDeviceOnline,
        last_seen: device ? device.last_seen : null,
        firmware_version: device ? device.firmware_version : 'v1.4.2-edge'
      },
      active_alerts: activeAlerts.slice(0, 5),
      active_alerts_count: activeAlerts.length,
      total_machine_stops: totalStops,
      thresholds: {
        warning_distance: Number(machine.warning_distance),
        restricted_distance: Number(machine.restricted_distance),
        normal_distance: Number(machine.normal_distance)
      },
      last_updated: new Date().toISOString()
    };

    return successResponse(res, overview, 'Dashboard overview retrieved successfully.');
  } catch (err) {
    next(err);
  }
};
