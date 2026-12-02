import { db } from '../config/database.js';
import { broadcastAlert } from './websocketService.js';

export const alertService = {
  // Create and broadcast an alert
  async createAlert({ machine_id, device_id, alert_type, severity = 'INFO', description, alert_status = 'ACTIVE' }) {
    const alert = await db.insert('alerts', {
      machine_id,
      device_id,
      alert_type,
      severity,
      description,
      alert_status,
      timestamp: new Date().toISOString()
    });

    broadcastAlert(alert);
    return alert;
  },

  // Query alerts with filters
  async getAlerts({ severity, status, machine_id, limit = 50, offset = 0 } = {}) {
    let alerts = await db.find('alerts');

    if (machine_id) {
      alerts = alerts.filter(a => a.machine_id === machine_id);
    }
    if (severity && severity !== 'ALL') {
      alerts = alerts.filter(a => a.severity.toUpperCase() === severity.toUpperCase());
    }
    if (status && status !== 'ALL') {
      alerts = alerts.filter(a => a.alert_status.toUpperCase() === status.toUpperCase());
    }

    // Sort newest first
    alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const total = alerts.length;
    const paginated = alerts.slice(offset, offset + limit);

    return { total, alerts: paginated };
  },

  // Get active unresolved alerts
  async getActiveAlerts(machine_id) {
    let alerts = await db.find('alerts', { alert_status: 'ACTIVE' });
    if (machine_id) {
      alerts = alerts.filter(a => a.machine_id === machine_id);
    }
    alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return alerts;
  },

  // Acknowledge or resolve an alert
  async updateStatus(alert_id, alert_status) {
    const validStatuses = ['ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'];
    if (!validStatuses.includes(alert_status)) {
      throw new Error(`Invalid status. Allowed values: ${validStatuses.join(', ')}`);
    }

    const updated = await db.update('alerts', { alert_id }, { alert_status });
    return updated[0] || null;
  }
};
