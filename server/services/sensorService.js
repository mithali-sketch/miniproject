import { db } from '../config/database.js';
import { machineService } from './machineService.js';
import { alertService } from './alertService.js';
import { broadcastTelemetry } from './websocketService.js';
import { calculateSafetyZone } from '../utils/zoneCalculator.js';

export const sensorService = {
  // Ingest reading from ESP32 hardware
  async ingestReading({ device_id, machine_id, distance_cm, detected_zone, sensor_status = 'ACTIVE', timestamp }) {
    // 1. Resolve Machine
    const machine = await machineService.getMachine(machine_id);
    if (!machine) {
      const err = new Error(`Machine '${machine_id}' is not registered in the safety platform.`);
      err.statusCode = 404;
      throw err;
    }

    const previousZone = machine.current_zone || 'NORMAL';

    // 2. Resolve / Update Device (Category 6: Device information)
    let device = await db.findOne('devices', { device_code: device_id });
    if (!device) {
      device = await db.findOne('devices', { device_id: device_id });
    }
    const resolvedDeviceStatus = sensor_status === 'ACTIVE' ? 'CONNECTED' : (sensor_status === 'DISCONNECTED' ? 'DISCONNECTED' : 'FAULT');

    if (!device) {
      device = await db.insert('devices', {
        device_code: device_id,
        device_name: `ESP32 Node (${device_id})`,
        machine_id: machine.machine_id,
        connected_machine: machine.machine_code,
        device_status: resolvedDeviceStatus,
        sensor_status,
        last_seen: new Date().toISOString()
      });
    } else {
      await db.update('devices', { device_id: device.device_id }, {
        last_seen: new Date().toISOString(),
        device_status: resolvedDeviceStatus,
        sensor_status
      });
      device.device_status = resolvedDeviceStatus;
      device.sensor_status = sensor_status;
      device.last_seen = new Date().toISOString();
    }

    // 3. Compute / Verify Safety Zone
    const evaluatedZone = sensor_status === 'ACTIVE' ? calculateSafetyZone(distance_cm, machine) : 'ERROR';
    const finalZone = detected_zone || evaluatedZone;

    // 4. Store Sensor Reading Record (Category 2: Sensor readings)
    const reading = await db.insert('sensor_readings', {
      device_id: device.device_id,
      machine_id: machine.machine_id,
      distance_cm: Number(distance_cm),
      detected_zone: finalZone,
      sensor_status,
      timestamp: timestamp || new Date().toISOString()
    });

    // Update machine's current_zone and updated_at
    await db.update('machines', { machine_id: machine.machine_id }, { current_zone: finalZone });

    // 5. Evaluate Machine State Transitions & Safety Alerts (Categories 3 & 4)
    // IMPORTANT: The ESP32 independently performed the immediate physical machine-stop via relay.
    // The backend records the result and preserves interlock state.
    const currentStatus = machine.machine_status;

    // A. SENSOR FAULT / DISCONNECTED
    if (sensor_status === 'DISCONNECTED' || sensor_status === 'NO_ECHO' || sensor_status === 'TIMEOUT' || finalZone === 'ERROR') {
      if (currentStatus !== 'INTERLOCKED' && currentStatus !== 'STOPPED') {
        await machineService.transitionStatus(
          machine.machine_id,
          'INTERLOCKED',
          `Fail-safe interlock activated: Ultrasonic sensor status is ${sensor_status}.`,
          'Sensor disconnected',
          'ERROR'
        );
      }
      if (previousZone !== 'ERROR') {
        await alertService.createAlert({
          machine_id: machine.machine_id,
          device_id: device.device_id,
          alert_type: 'Sensor disconnected',
          severity: 'CRITICAL',
          description: `HC-SR04 sensor reported '${sensor_status}'. Machine cannot be treated as safe; fail-safe interlock active.`
        });
      }
    }
    // B. RESTRICTED ZONE INTRUSION (distance <= restricted_distance)
    else if (finalZone === 'RESTRICTED') {
      if (currentStatus !== 'INTERLOCKED' && currentStatus !== 'STOPPED') {
        await machineService.transitionStatus(
          machine.machine_id,
          'INTERLOCKED',
          `Worker entered restricted zone (${distance_cm} cm <= ${machine.restricted_distance} cm). Local ESP32 relay cut motor power.`,
          'Restricted zone detected',
          'RESTRICTED'
        );
      }

      if (previousZone !== 'RESTRICTED') {
        await alertService.createAlert({
          machine_id: machine.machine_id,
          device_id: device.device_id,
          alert_type: 'Restricted zone entered',
          severity: 'CRITICAL',
          description: `Worker entered restricted proximity (${distance_cm} cm <= ${machine.restricted_distance} cm).`
        });

        await alertService.createAlert({
          machine_id: machine.machine_id,
          device_id: device.device_id,
          alert_type: 'Machine interlock activated',
          severity: 'CRITICAL',
          description: `Automated machine interlock engaged by ESP32. Manual reset required after perimeter clearance.`
        });
      }
    }
    // C. WARNING ZONE (restricted_distance < distance <= warning_distance)
    else if (finalZone === 'WARNING') {
      // Machine stays RUNNING unless already INTERLOCKED/STOPPED (never auto-restarts!)
      if (previousZone !== 'WARNING') {
        await alertService.createAlert({
          machine_id: machine.machine_id,
          device_id: device.device_id,
          alert_type: 'Person approaching machine',
          severity: 'WARNING',
          description: `Warning zone entered (${distance_cm} cm <= ${machine.warning_distance} cm). Acoustic buzzer activated.`
        });
      }
    }
    // D. NORMAL ZONE (distance > warning_distance)
    else {
      // If machine was INTERLOCKED or STOPPED, it MUST REMAIN stopped/interlocked until manual reset!
      if (previousZone === 'RESTRICTED' && (currentStatus === 'INTERLOCKED' || currentStatus === 'STOPPED')) {
        await alertService.createAlert({
          machine_id: machine.machine_id,
          device_id: device.device_id,
          alert_type: 'Manual reset required',
          severity: 'INFO',
          description: `Worker returned to normal distance (${distance_cm} cm), but machine remains interlocked until manual reset button is pressed.`
        });
      }
    }

    // 6. Broadcast live telemetry to connected WebSocket dashboards
    const updatedMachine = await machineService.getMachine(machine.machine_id);
    broadcastTelemetry({
      event: 'SENSOR_DATA',
      reading: {
        distance_cm: Number(distance_cm),
        detected_zone: finalZone,
        sensor_status,
        timestamp: reading.timestamp
      },
      machine: {
        machine_id: updatedMachine.machine_id,
        machine_code: updatedMachine.machine_code,
        machine_name: updatedMachine.machine_name,
        machine_status: updatedMachine.machine_status,
        current_zone: updatedMachine.current_zone,
        updated_at: updatedMachine.updated_at
      },
      device: {
        device_id: device.device_id,
        device_code: device.device_code,
        device_status: device.device_status,
        sensor_status: device.sensor_status,
        last_seen: device.last_seen
      }
    });

    return {
      reading_id: reading.reading_id,
      distance_cm: reading.distance_cm,
      detected_zone: finalZone,
      machine_status: updatedMachine.machine_status,
      current_zone: updatedMachine.current_zone,
      timestamp: reading.timestamp
    };
  },

  // Get latest reading
  async getLatestReading(machine_id) {
    const machine = await machineService.getMachine(machine_id);
    if (!machine) return null;

    const readings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    return readings[0] || null;
  },

  // Get reading history with date and machine filtering
  async getReadingHistory({ machine_id, startDate, endDate, limit = 100 } = {}) {
    const machine = await machineService.getMachine(machine_id);
    let readings = await db.find('sensor_readings', machine ? { machine_id: machine.machine_id } : {});

    if (startDate) {
      const s = new Date(startDate).getTime();
      readings = readings.filter(r => new Date(r.timestamp).getTime() >= s);
    }
    if (endDate) {
      const e = new Date(endDate).getTime();
      readings = readings.filter(r => new Date(r.timestamp).getTime() <= e);
    }

    readings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return readings.slice(0, Number(limit));
  }
};
