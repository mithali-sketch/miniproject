import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Download,
  Activity,
  PlusCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useSafety } from '../context/SafetyContext';

export const AnalyticsPage = () => {
  const { state, distanceHistory } = useSafety();
  const [overview, setOverview] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [responseTimes, setResponseTimes] = useState([]);
  const [machineStops, setMachineStops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Physical Test Result Form State (Category 7: Real measurements only)
  const [showTestForm, setShowTestForm] = useState(false);
  const [testForm, setTestForm] = useState({
    evaluation_period: 'Bench Test Trial #1',
    successful_restricted_detections: 10,
    false_alarm_count: 0,
    missed_detection_count: 0,
    relay_activation_time_ms: 14.5,
    successful_interlock_activations: 10,
    total_interlock_attempts: 10,
    notes: ''
  });
  const [submitMessage, setSubmitMessage] = useState('');

  const loadAnalytics = async () => {
    try {
      const [ovRes, alRes, rtRes, msRes] = await Promise.all([
        fetch('/api/analytics/overview'),
        fetch('/api/analytics/alerts'),
        fetch('/api/analytics/response-time'),
        fetch('/api/analytics/machine-stops')
      ]);

      if (ovRes.ok) setOverview((await ovRes.json()).data);
      if (alRes.ok) setHourlyData((await alRes.json()).data || []);
      if (rtRes.ok) setResponseTimes((await rtRes.json()).data || []);
      if (msRes.ok) setMachineStops((await msRes.json()).data || []);
    } catch (e) {
      console.warn('Analytics load error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [state.emergencyStopsCount, state.warningEventsCount]);

  const handleRecordTest = async (e) => {
    e.preventDefault();
    setSubmitMessage('');
    try {
      const res = await fetch('/api/analytics/performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evaluation_period: testForm.evaluation_period,
          successful_restricted_detections: Number(testForm.successful_restricted_detections),
          false_alarm_count: Number(testForm.false_alarm_count),
          missed_detection_count: Number(testForm.missed_detection_count),
          relay_activation_time_ms: Number(testForm.relay_activation_time_ms),
          successful_interlock_activations: Number(testForm.successful_interlock_activations),
          total_interlock_attempts: Number(testForm.total_interlock_attempts),
          notes: testForm.notes
        })
      });
      const json = await res.json();
      if (json.success) {
        setSubmitMessage('Evaluation trial saved! Metrics recalculated from actual test data.');
        setShowTestForm(false);
        await loadAnalytics();
      } else {
        setSubmitMessage(json.error || 'Failed to save test trial.');
      }
    } catch (err) {
      setSubmitMessage('Network error submitting evaluation trial.');
    }
  };

  const handleExportCSV = () => {
    window.open('/api/export/csv', '_blank');
  };

  const zoneCounts = distanceHistory.reduce(
    (acc, pt) => {
      if (pt.zone === 'RESTRICTED') acc.restricted += 1;
      else if (pt.zone === 'WARNING') acc.warning += 1;
      else acc.normal += 1;
      return acc;
    },
    { normal: 0, warning: 0, restricted: 0 }
  );

  const zonePieData = [
    { name: 'Normal Zone', value: zoneCounts.normal || 1, color: '#22A06B' },
    { name: 'Warning Zone', value: zoneCounts.warning, color: '#F2A93B' },
    { name: 'Restricted Interlock', value: zoneCounts.restricted, color: '#E65353' }
  ].filter(d => d.value > 0);

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Page Title & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-turquoise)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}
            >
              <BarChart3 size={20} />
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-deep-teal)', letterSpacing: '-0.02em' }}>
              Safety Analytics & Performance Evaluation
            </h1>
          </div>
          <p style={{ fontSize: '0.825rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
            Real-time metrics computed strictly from stored sensor readings, interlock events, and physical bench tests.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowTestForm(prev => !prev)}
            className="btn btn-teal"
            style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
          >
            <PlusCircle size={16} />
            <span>{showTestForm ? 'Hide Test Entry' : 'Record Physical Test Result'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="btn btn-primary"
            style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
          >
            <Download size={16} />
            <span>Export Analytics CSV</span>
          </button>
        </div>
      </div>

      {submitMessage && (
        <div
          style={{
            padding: '0.875rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-emerald-bg)',
            border: '1px solid var(--color-emerald-border)',
            color: 'var(--color-emerald)',
            fontSize: '0.85rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <CheckCircle2 size={18} />
          <span>{submitMessage}</span>
        </div>
      )}

      {/* Optional Physical Evaluation Entry Form */}
      {showTestForm && (
        <form onSubmit={handleRecordTest} className="card" style={{ border: '2px solid var(--color-turquoise)' }}>
          <div className="card-header">
            <div className="card-title">
              <PlusCircle size={20} color="var(--color-turquoise)" />
              <span>Record Verified Physical Evaluation Test (Category 7)</span>
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Evaluation Period / Trial Label</label>
              <input
                type="text"
                className="form-input"
                value={testForm.evaluation_period}
                onChange={e => setTestForm({ ...testForm, evaluation_period: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Successful Restricted Detections</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={testForm.successful_restricted_detections}
                onChange={e => setTestForm({ ...testForm, successful_restricted_detections: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Relay Activation Time (ms)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="form-input"
                value={testForm.relay_activation_time_ms}
                onChange={e => setTestForm({ ...testForm, relay_activation_time_ms: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">False Alarms Count</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={testForm.false_alarm_count}
                onChange={e => setTestForm({ ...testForm, false_alarm_count: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Missed Detections Count</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={testForm.missed_detection_count}
                onChange={e => setTestForm({ ...testForm, missed_detection_count: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Successful Interlock Activations / Attempts</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={testForm.successful_interlock_activations}
                  onChange={e => setTestForm({ ...testForm, successful_interlock_activations: e.target.value })}
                  required
                />
                <input
                  type="number"
                  min="1"
                  className="form-input"
                  value={testForm.total_interlock_attempts}
                  onChange={e => setTestForm({ ...testForm, total_interlock_attempts: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={() => setShowTestForm(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save &amp; Calculate Performance Metrics
            </button>
          </div>
        </form>
      )}

      {/* KPI Cards — Calculated strictly from actual records */}
      <div className="grid-4">
        <div className="card">
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest-muted)', textTransform: 'uppercase' }}>
            DETECTION ACCURACY (VERIFIED)
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: overview?.has_recorded_tests ? 'var(--color-emerald)' : 'var(--color-forest-muted)', marginTop: '0.35rem' }}>
            {overview?.detection_accuracy_percentage !== null && overview?.detection_accuracy_percentage !== undefined
              ? `${overview.detection_accuracy_percentage}%`
              : 'No Tests Yet'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)', marginTop: '0.5rem' }}>
            {overview?.has_recorded_tests
              ? `${overview.successful_restricted_detections} hits, ${overview.false_alarm_count} false, ${overview.missed_detection_count} missed`
              : 'Record a physical test trial to calculate'}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest-muted)', textTransform: 'uppercase' }}>
            RELAY ACTIVATION TIME
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-deep-teal)', marginTop: '0.35rem' }}>
            {overview?.mean_relay_activation_time_ms !== null && overview?.mean_relay_activation_time_ms !== undefined
              ? `${overview.mean_relay_activation_time_ms} ms`
              : 'Unmeasured'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)', marginTop: '0.5rem' }}>
            Measured relay trip latency across {overview?.total_evaluation_runs || 0} trials
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest-muted)', textTransform: 'uppercase' }}>
            INTERLOCK SUCCESS RATE
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-turquoise)', marginTop: '0.35rem' }}>
            {overview?.interlock_success_rate !== null && overview?.interlock_success_rate !== undefined
              ? `${overview.interlock_success_rate}%`
              : 'No Tests Yet'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)', marginTop: '0.5rem' }}>
            {overview?.successful_interlock_activations || 0} / {overview?.total_interlock_attempts || 0} successful interlocks
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest-muted)', textTransform: 'uppercase' }}>
            RECORDED MACHINE STOPS
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-coral)', marginTop: '0.35rem' }}>
            {overview?.total_machine_stops ?? state.emergencyStopsCount} Events
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)', marginTop: '0.5rem' }}>
            Accepted Resets: {overview?.accepted_resets_count || 0} • Rejected: {overview?.rejected_resets_count || 0}
          </div>
        </div>
      </div>

      {/* Row 1: Distance Measurements Over Time & Hourly Zone Events */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={20} color="var(--color-turquoise)" />
              <span>Distance Measurements Over Time (Stored Telemetry)</span>
            </div>
            <span className="badge badge-teal">Live Stream</span>
          </div>

          <div style={{ height: '260px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={distanceHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="distAnalyticsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-turquoise)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--color-turquoise)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[0, 160]} tick={{ fontSize: 10, fill: '#64748b' }} unit="cm" />
                <Tooltip />
                <ReferenceLine y={state.warningThreshold} stroke="var(--color-amber)" strokeDasharray="4 4" label={{ value: `Warn: ${state.warningThreshold}cm`, fill: '#b45309', fontSize: 10 }} />
                <ReferenceLine y={state.restrictedThreshold} stroke="var(--color-coral)" strokeDasharray="4 4" label={{ value: `Stop: ${state.restrictedThreshold}cm`, fill: '#dc2626', fontSize: 10 }} />
                <Area type="monotone" dataKey="distance" stroke="var(--color-turquoise)" strokeWidth={2.5} fillOpacity={1} fill="url(#distAnalyticsGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <BarChart3 size={20} color="var(--color-deep-teal)" />
              <span>Stored Hourly Zone Readings</span>
            </div>
          </div>

          <div style={{ height: '260px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="normalReadings" name="Normal Readings" stackId="a" fill="var(--color-emerald)" />
                <Bar dataKey="warningEvents" name="Warning Approaches" stackId="a" fill="var(--color-amber)" />
                <Bar dataKey="restrictedStops" name="Restricted Breaches" stackId="a" fill="var(--color-coral)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Live Zone Distribution & Measured Relay Latency */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <PieIcon size={20} color="var(--color-deep-teal)" />
              <span>Observed Session Zone Distribution</span>
            </div>
            <span className="badge badge-purple">{distanceHistory.length} Samples</span>
          </div>

          <div style={{ height: '240px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={zonePieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value">
                  {zonePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <TrendingUp size={20} color="var(--color-emerald)" />
              <span>Measured Relay Activation Times (Bench Tests)</span>
            </div>
          </div>

          {responseTimes.length === 0 ? (
            <div style={{ height: '240px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-forest-muted)', textAlign: 'center', padding: '1rem' }}>
              <AlertCircle size={32} color="var(--color-turquoise)" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontWeight: 700, color: 'var(--color-deep-teal)' }}>No Bench Test Trials Recorded Yet</div>
              <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Click <strong>Record Physical Test Result</strong> above after measuring relay trip times on hardware.
              </div>
            </div>
          ) : (
            <div style={{ height: '240px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={responseTimes} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                  <XAxis dataKey="testId" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} unit="ms" />
                  <Tooltip />
                  <Bar dataKey="relayActivationTimeMs" name="Relay Time (ms)" fill="var(--color-turquoise)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
