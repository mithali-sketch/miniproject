import { db } from '../config/database.js';
import { validateThresholds } from '../utils/zoneCalculator.js';
import { broadcastTelemetry } from './websocketService.js';

export const machineService = {
  // Resolve machine by UUID, DZ-001, or fallback alias MACHINE-001
  async getMachine(machineIdOrCode) {
    if (machineIdOrCode) {
      const byId = await db.findOne('machines', { machine_id: machineIdOrCode });
      if (byId) return byId;
      const byCode = await db.findOne('machines', { machine_code: machineIdOrCode });
      if (byCode) return byCode;
    }
    const machines = await db.find('machines');
    return machines[0] || null;
  },

  // Category 1: Machine information & current status
  async getStatus(machineId) {
    const machine = await this.getMachine(machineId);
    if (!machine) throw new Error('Machine not found.');

    const recentReadings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    const latestReading = recentReadings[0] || null;

    return {
      machine_id: machine.machine_id,
      machine_code: machine.machine_code,
      machine_name: machine.machine_name,
      operating_state: machine.operating_state,
      machine_status: machine.machine_status,
      current_zone: machine.current_zone || (latestReading ? latestReading.detected_zone : 'NORMAL'),
      current_distance_cm: latestReading ? Number(latestReading.distance_cm) : null,
      warning_distance: Number(machine.warning_distance),
      restricted_distance: Number(machine.restricted_distance),
      last_updated: machine.updated_at
    };
  },

  // Get configuration thresholds
  async getConfiguration(machineId) {
    const machine = await this.getMachine(machineId);
    if (!machine) throw new Error('Machine not found.');

    return {
      machine_id: machine.machine_id,
      machine_code: machine.machine_code,
      machine_name: machine.machine_name,
      normal_distance: Number(machine.normal_distance),
      warning_distance: Number(machine.warning_distance),
      restricted_distance: Number(machine.restricted_distance),
      operating_state: machine.operating_state,
      updated_at: machine.updated_at
    };
  },

  // Update configuration (Admin only)
  async updateConfiguration(machineId, updates) {
    const machine = await this.getMachine(machineId);
    if (!machine) throw new Error('Machine not found.');

    const newRestricted = updates.restricted_distance !== undefined ? updates.restricted_distance : machine.restricted_distance;
    const newWarning = updates.warning_distance !== undefined ? updates.warning_distance : machine.warning_distance;
    const newNormal = updates.normal_distance !== undefined ? updates.normal_distance : machine.normal_distance;

    // Validate consistency
    const validation = validateThresholds(newRestricted, newWarning, newNormal);
    if (!validation.valid) {
      const err = new Error(validation.error);
      err.statusCode = 400;
      throw err;
    }

    const updatedData = {
      restricted_distance: Number(newRestricted),
      warning_distance: Number(newWarning),
      normal_distance: Number(newNormal),
      operating_state: updates.operating_state || machine.operating_state
    };

    await db.update('machines', { machine_id: machine.machine_id }, updatedData);

    // Record machine audit event
    await db.insert('machine_events', {
      machine_id: machine.machine_id,
      event_name: 'Thresholds reconfigured',
      previous_status: machine.machine_status,
      current_status: machine.machine_status,
      event_reason: `Safety zone thresholds updated: Restricted=${newRestricted}cm, Warning=${newWarning}cm, Normal=${newNormal}cm`
    });

    const updated = await this.getMachine(machine.machine_id);
    broadcastTelemetry({
      event: 'CONFIG_UPDATED',
      machine: updated
    });

    return updated;
  },

  // Category 4: Update machine state & current zone and record complete transition history
  async transitionStatus(machineId, newStatus, reason, eventName = 'State transition', currentZone = undefined) {
    const machine = await this.getMachine(machineId);
    if (!machine) return null;

    const previousStatus = machine.machine_status;
    const updates = { machine_status: newStatus };
    if (currentZone !== undefined) {
      updates.current_zone = currentZone;
    }

    await db.update('machines', { machine_id: machine.machine_id }, updates);

    if (previousStatus !== newStatus) {
      await db.insert('machine_events', {
        machine_id: machine.machine_id,
        event_name: eventName,
        previous_status: previousStatus,
        current_status: newStatus,
        event_reason: reason
      });
      machine.machine_status = newStatus;
    }

    if (currentZone !== undefined) {
      machine.current_zone = currentZone;
    }

    return machine;
  }
};
