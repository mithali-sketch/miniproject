import { db } from '../config/database.js';
import { machineService } from './machineService.js';

export const analyticsService = {
  // 1. Overview KPIs (Computed purely from stored records and actual test trials)
  async getOverview(machine_id) {
    const alerts = await db.find('alerts');
    const machineEvents = await db.find('machine_events');
    const resetLogs = await db.find('reset_logs');
    const metrics = await db.find('performance_metrics');

    const totalStops = machineEvents.filter(
      e => e.current_status === 'STOPPED' || e.current_status === 'INTERLOCKED'
    ).length;
    const warningAlerts = alerts.filter(a => a.severity === 'WARNING').length;
    const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL').length;
    const acceptedResets = resetLogs.filter(r => r.reset_status === 'ACCEPTED' || r.reset_status === 'APPROVED').length;
    const rejectedResets = resetLogs.filter(r => r.reset_status === 'REJECTED').length;

    const aggregated = this._aggregatePerformanceMetrics(metrics);

    return {
      total_machine_stops: totalStops,
      total_warning_alerts: warningAlerts,
      total_critical_alerts: criticalAlerts,
      accepted_resets_count: acceptedResets,
      rejected_resets_count: rejectedResets,
      ...aggregated
    };
  },

  // 2. Record Actual Physical Evaluation Test Result (Category 7: Performance measurements)
  // Never generates imaginary accuracy percentages — calculates from verified trial outcomes.
  async recordPerformanceTest({
    machine_id,
    successful_restricted_detections = 0,
    false_alarm_count = 0,
    missed_detection_count = 0,
    relay_activation_time_ms = null,
    successful_interlock_activations = 0,
    total_interlock_attempts = 0,
    evaluation_period = 'Physical Bench Test',
    notes = ''
  }) {
    const machine = await machineService.getMachine(machine_id);
    if (!machine) throw new Error('Machine not found.');

    const succDet = Number(successful_restricted_detections);
    const falseAlm = Number(false_alarm_count);
    const missedDet = Number(missed_detection_count);
    const succInterlock = Number(successful_interlock_activations);
    const totalInterlock = Number(total_interlock_attempts) || succInterlock;

    const totalDetectionCases = succDet + falseAlm + missedDet;
    const detectionAccuracy = totalDetectionCases > 0
      ? Number(((succDet / totalDetectionCases) * 100).toFixed(2))
      : null;

    const interlockSuccessRate = totalInterlock > 0
      ? Number(((succInterlock / totalInterlock) * 100).toFixed(2))
      : null;

    const record = await db.insert('performance_metrics', {
      machine_id: machine.machine_id,
      successful_restricted_detections: succDet,
      false_alarm_count: falseAlm,
      missed_detection_count: missedDet,
      relay_activation_time_ms: relay_activation_time_ms !== null ? Number(relay_activation_time_ms) : null,
      successful_interlock_activations: succInterlock,
      total_interlock_attempts: totalInterlock,
      detection_accuracy: detectionAccuracy,
      interlock_success_rate: interlockSuccessRate,
      evaluation_period,
      notes
    });

    return record;
  },

  // Helper: Aggregate actual recorded performance tests
  _aggregatePerformanceMetrics(metrics) {
    if (!metrics || metrics.length === 0) {
      return {
        has_recorded_tests: false,
        total_evaluation_runs: 0,
        successful_restricted_detections: 0,
        false_alarm_count: 0,
        missed_detection_count: 0,
        successful_interlock_activations: 0,
        total_interlock_attempts: 0,
        detection_accuracy_percentage: null,
        mean_relay_activation_time_ms: null,
        interlock_success_rate: null,
        evaluation_period: 'No physical evaluation tests recorded yet',
        calculation_note: 'Accuracy and interlock rates are calculated only after physical test trials are submitted.'
      };
    }

    let succDet = 0;
    let falseAlm = 0;
    let missedDet = 0;
    let succInterlock = 0;
    let totalInterlock = 0;
    const relayTimes = [];

    for (const m of metrics) {
      succDet += Number(m.successful_restricted_detections || 0);
      falseAlm += Number(m.false_alarm_count || 0);
      missedDet += Number(m.missed_detection_count || 0);
      succInterlock += Number(m.successful_interlock_activations || 0);
      totalInterlock += Number(m.total_interlock_attempts || 0);
      if (m.relay_activation_time_ms !== null && m.relay_activation_time_ms !== undefined) {
        relayTimes.push(Number(m.relay_activation_time_ms));
      }
    }

    const totalCases = succDet + falseAlm + missedDet;
    const detectionAccuracy = totalCases > 0 ? Number(((succDet / totalCases) * 100).toFixed(2)) : null;
    const interlockRate = totalInterlock > 0 ? Number(((succInterlock / totalInterlock) * 100).toFixed(2)) : null;
    const avgRelayMs = relayTimes.length > 0
      ? Number((relayTimes.reduce((a, b) => a + b, 0) / relayTimes.length).toFixed(2))
      : null;

    return {
      has_recorded_tests: true,
      total_evaluation_runs: metrics.length,
      successful_restricted_detections: succDet,
      false_alarm_count: falseAlm,
      missed_detection_count: missedDet,
      successful_interlock_activations: succInterlock,
      total_interlock_attempts: totalInterlock,
      detection_accuracy_percentage: detectionAccuracy,
      mean_relay_activation_time_ms: avgRelayMs,
      interlock_success_rate: interlockRate,
      evaluation_period: metrics[0].evaluation_period || 'Recorded Test Trials',
      calculation_note: 'Calculated directly from verified physical test outcomes.'
    };
  },

  // 3. Response Time Distribution from actual recorded tests (for Recharts)
  async getResponseTimeDistribution(machine_id) {
    const metrics = await db.find('performance_metrics');
    return metrics
      .filter(m => m.relay_activation_time_ms !== null && m.relay_activation_time_ms !== undefined)
      .map((m, idx) => ({
        testId: m.evaluation_period || `Trial-${idx + 1}`,
        relayActivationTimeMs: Number(m.relay_activation_time_ms),
        successfulInterlocks: Number(m.successful_interlock_activations || 0),
        timestamp: m.created_at
      }));
  },

  // 4. Alerts & Zone Distribution Analytics computed from stored readings and alerts (Recharts-ready)
  async getAlertsAnalytics(machine_id) {
    const readings = await db.find('sensor_readings');
    const alerts = await db.find('alerts');

    // Group actual readings & alerts by hour slot (HH:00)
    const buckets = new Map();

    for (const r of readings) {
      const d = new Date(r.timestamp);
      const hourKey = `${String(d.getHours()).padStart(2, '0')}:00`;
      if (!buckets.has(hourKey)) {
        buckets.set(hourKey, { hour: hourKey, normalReadings: 0, warningEvents: 0, restrictedStops: 0 });
      }
      const b = buckets.get(hourKey);
      if (r.detected_zone === 'NORMAL') b.normalReadings += 1;
      else if (r.detected_zone === 'WARNING') b.warningEvents += 1;
      else if (r.detected_zone === 'RESTRICTED') b.restrictedStops += 1;
    }

    for (const a of alerts) {
      const d = new Date(a.timestamp);
      const hourKey = `${String(d.getHours()).padStart(2, '0')}:00`;
      if (!buckets.has(hourKey)) {
        buckets.set(hourKey, { hour: hourKey, normalReadings: 0, warningEvents: 0, restrictedStops: 0 });
      }
    }

    return Array.from(buckets.values()).sort((a, b) => a.hour.localeCompare(b.hour));
  },

  // 5. Machine Stops History & Reasons
  async getMachineStops(machine_id) {
    const events = await db.find('machine_events');
    const stopEvents = events.filter(e => e.current_status === 'STOPPED' || e.current_status === 'INTERLOCKED');
    stopEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return stopEvents;
  },

  // 6. Performance Metrics Raw Records + Aggregated Summary
  async getPerformanceMetrics(machine_id) {
    const metrics = await db.find('performance_metrics');
    return {
      summary: this._aggregatePerformanceMetrics(metrics),
      records: metrics
    };
  }
};
