import { db } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

export const getDevices = async (req, res, next) => {
  try {
    const devices = await db.find('devices');
    const machines = await db.find('machines');

    const enriched = devices.map(d => {
      let isOnline = false;
      if (d.last_seen) {
        const elapsed = Date.now() - new Date(d.last_seen).getTime();
        isOnline = elapsed < 20000 && d.device_status === 'CONNECTED';
      }
      const linkedMachine = machines.find(m => m.machine_id === d.machine_id);

      return {
        device_id: d.device_id,
        device_code: d.device_code,
        device_name: d.device_name,
        machine_id: d.machine_id,
        connected_machine: d.connected_machine || linkedMachine?.machine_code || 'DZ-001',
        device_status: isOnline ? 'CONNECTED' : (d.device_status || 'DISCONNECTED'),
        sensor_status: d.sensor_status || 'ACTIVE',
        is_online: isOnline,
        last_seen: d.last_seen,
        last_communication: d.last_seen,
        firmware_version: d.firmware_version,
        created_at: d.created_at
      };
    });
    return successResponse(res, enriched, 'Devices retrieved successfully.');
  } catch (err) {
    next(err);
  }
};

export const getDeviceStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    let device = await db.findOne('devices', { device_id: id });
    if (!device) {
      device = await db.findOne('devices', { device_code: id });
    }

    if (!device) return errorResponse(res, 'Device not found.', 404);

    const machines = await db.find('machines');
    const linkedMachine = machines.find(m => m.machine_id === device.machine_id);

    const elapsed = Date.now() - new Date(device.last_seen).getTime();
    const isOnline = elapsed < 20000 && device.device_status === 'CONNECTED';

    return successResponse(res, {
      device_id: device.device_id,
      device_code: device.device_code,
      device_name: device.device_name,
      connected_machine: device.connected_machine || linkedMachine?.machine_code || 'DZ-001',
      device_status: isOnline ? 'CONNECTED' : (device.device_status || 'DISCONNECTED'),
      sensor_status: device.sensor_status || 'ACTIVE',
      is_online: isOnline,
      last_seen: device.last_seen,
      last_communication: device.last_seen,
      firmware_version: device.firmware_version
    });
  } catch (err) {
    next(err);
  }
};
