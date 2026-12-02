import React from 'react';
import {
  Activity,
  Power,
  Shield,
  Ruler,
  AlertTriangle,
  AlertOctagon,
  Wifi,
  Clock,
  Radio,
  Sliders,
  CheckCircle2,
  ChevronRight,
  TrendingDown,
  ArrowUpRight,
  RotateCcw
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useSafety } from '../context/SafetyContext';

export const DashboardPage = ({ setActivePage, openResetModal }) => {
  const { state, alerts, distanceHistory } = useSafety();

  // Summary Card Definitions (All 8 mandatory requirements)
  const summaryCards = [
    {
      id: 'system-status',
      title: 'System Status',
      value: state.systemStatus,
      subtitle: state.sensorConnected ? 'ESP32 Edge Core Active' : 'Sensor Cable Fault Detected',
      icon: Activity,
      color: state.systemStatus === 'ONLINE' ? 'var(--color-emerald)' : 'var(--color-coral)',
      badge: state.systemStatus === 'ONLINE' ? 'OPERATIONAL' : 'DEGRADED',
      badgeClass: state.systemStatus === 'ONLINE' ? 'badge-normal' : 'badge-danger'
    },
    {
      id: 'machine-status',
      title: 'Machine Status',
      value: state.machineStatus,
      subtitle: state.relayStatus === 'ENERGIZED' ? 'Relay Energized (Motor On)' : 'Interlock Tripped (Motor Cut)',
      icon: Power,
      color: state.machineStatus === 'RUNNING' ? 'var(--color-emerald)' : 'var(--color-coral)',
      badge: state.machineStatus === 'RUNNING' ? 'RUNNING' : 'INTERLOCKED',
      badgeClass: state.machineStatus === 'RUNNING' ? 'badge-normal' : 'badge-danger'
    },
    {
      id: 'person-distance',
      title: 'Person Distance',
      value: `${state.distance} cm`,
      subtitle: `Baseline range: 5 to 400 cm`,
      icon: Ruler,
      color: state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-turquoise)',
      badge: `${state.distance} cm`,
      badgeClass: state.zone === 'RESTRICTED' ? 'badge-danger' : state.zone === 'WARNING' ? 'badge-warning' : 'badge-teal'
    },
    {
      id: 'safety-zone',
      title: 'Safety Zone',
      value: `${state.zone} ZONE`,
      subtitle: state.zone === 'NORMAL' ? 'Area verified clear' : state.zone === 'WARNING' ? 'Worker approaching machine' : 'Critical hazard incursion!',
      icon: Shield,
      color: state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-emerald)',
      badge: state.zone,
      badgeClass: state.zone === 'RESTRICTED' ? 'badge-danger' : state.zone === 'WARNING' ? 'badge-warning' : 'badge-normal'
    },
    {
      id: 'total-warnings',
      title: 'Total Warning Events',
      value: state.warningEventsCount,
      subtitle: 'Approached warning boundary (≤ 50cm)',
      icon: AlertTriangle,
      color: 'var(--color-amber)',
      badge: 'PROXIMITY ALERTS',
      badgeClass: 'badge-warning'
    },
    {
      id: 'emergency-stops',
      title: 'Emergency Stop Events',
      value: state.emergencyStopsCount,
      subtitle: 'Critical interlock halts triggered',
      icon: AlertOctagon,
      color: 'var(--color-coral)',
      badge: 'INTERLOCK TRIPS',
      badgeClass: 'badge-danger'
    },
    {
      id: 'sensor-status',
      title: 'Sensor Connection',
      value: state.sensorConnected ? 'CONNECTED' : 'DISCONNECTED',
      subtitle: 'HC-SR04 Ultrasonic Rangefinder',
      icon: Wifi,
      color: state.sensorConnected ? 'var(--color-emerald)' : 'var(--color-coral)',
      badge: state.sensorConnected ? 'PULSE ECHO OK' : 'NO ECHO',
      badgeClass: state.sensorConnected ? 'badge-normal' : 'badge-danger'
    },
    {
      id: 'last-updated',
      title: 'Last Updated Time',
      value: new Date(state.lastUpdated).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      subtitle: `Uptime: ${Math.floor(state.totalUptimeMinutes / 60)}h ${state.totalUptimeMinutes % 60}m`,
      icon: Clock,
      color: 'var(--color-muted-purple)',
      badge: 'LIVE 10Hz',
      badgeClass: 'badge-purple'
    }
  ];

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Critical Interlock Alert Banner when Machine is Stopped or Interlocked */}
      {(state.machineStatus === 'STOPPED' || state.machineStatus === 'INTERLOCKED') && (
        <div
          style={{
            backgroundColor: 'var(--color-coral-bg)',
            border: '2px solid var(--color-coral)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            boxShadow: 'var(--shadow-danger)',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                backgroundColor: 'var(--color-coral)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <AlertOctagon size={26} />
            </div>
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-coral)', letterSpacing: '-0.01em' }}>
                AUTOMATED MACHINE SAFETY INTERLOCK ENGAGED
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-forest-text)', marginTop: '0.2rem' }}>
                {state.distance <= state.restrictedThreshold
                  ? `Hazard Proximity Incursion (${state.distance} cm ≤ ${state.restrictedThreshold} cm). Relay is OPEN and DC motor power is isolated.`
                  : `Personnel has cleared hazard area (${state.distance} cm). Manual safety reset is required to resume motor operation.`}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => setActivePage('monitoring')}
              className="btn btn-secondary"
            >
              <Radio size={16} />
              <span>Inspect Live Twin</span>
            </button>
            <button
              onClick={openResetModal}
              className="btn btn-danger"
              style={{ padding: '0.625rem 1.25rem' }}
            >
              <RotateCcw size={16} />
              <span>Manual Reset Interlock</span>
            </button>
          </div>
        </div>
      )}

      {/* 8 Summary Cards Grid */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-deep-teal)' }}>
            System Telemetry & Safety Metrics
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-forest-muted)' }}>
            Continuous sampling via ESP32 Edge Interlock Controller
          </span>
        </div>

        <div className="grid-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '150px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Accent top stripe */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    backgroundColor: card.color
                  }}
                />

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-forest-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {card.title}
                    </span>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-deep-teal)', marginTop: '0.35rem', lineHeight: 1.1 }}>
                      {card.value}
                    </div>
                  </div>

                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)',
                      border: '1px solid var(--color-warm-cream-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: card.color
                    }}
                  >
                    <Icon size={22} />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(232, 223, 203, 0.5)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
                    {card.subtitle}
                  </span>
                  <span className={`badge ${card.badgeClass}`} style={{ fontSize: '0.675rem' }}>
                    {card.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Middle Section: Real-time Distance Trend & Live Safety Zone Status */}
      <div className="grid-2">
        {/* Real-time Distance Waveform Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={20} color="var(--color-turquoise)" />
              <span>Real-Time Distance Telemetry Stream</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge-teal">Sample Rate: 20Hz</span>
            </div>
          </div>

          <div style={{ height: '240px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={distanceHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="distGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-turquoise)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--color-turquoise)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[0, 150]} tick={{ fontSize: 10, fill: '#64748b' }} unit="cm" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-warm-cream-card)',
                    border: '1px solid var(--color-warm-cream-border)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--font-mono)'
                  }}
                />
                {/* Warning threshold line (50 cm) */}
                <ReferenceLine y={state.warningThreshold} stroke="var(--color-amber)" strokeDasharray="4 4" label={{ value: `Warn: ${state.warningThreshold}cm`, fill: '#b45309', fontSize: 10 }} />
                {/* Restricted threshold line (30 cm) */}
                <ReferenceLine y={state.restrictedThreshold} stroke="var(--color-coral)" strokeDasharray="4 4" label={{ value: `Stop: ${state.restrictedThreshold}cm`, fill: '#dc2626', fontSize: 10 }} />
                <Area type="monotone" dataKey="distance" stroke="var(--color-turquoise)" strokeWidth={2.5} fillOpacity={1} fill="url(#distGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
            <span>Green Area: &gt; {state.warningThreshold} cm (Safe)</span>
            <span style={{ color: '#b45309' }}>Amber Line: {state.warningThreshold} cm (Warning)</span>
            <span style={{ color: '#dc2626' }}>Red Line: {state.restrictedThreshold} cm (Relay Interlock)</span>
          </div>
        </div>

        {/* Live Zone Radar & Machine Interlock State Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header">
              <div className="card-title">
                <Shield size={20} color="var(--color-deep-teal)" />
                <span>Zone Safety Interlock Matrix</span>
              </div>
              <button
                onClick={() => setActivePage('monitoring')}
                className="btn btn-outline"
                style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
              >
                <span>Full Screen Twin</span>
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Visual 3-Stage Progress Gauge */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.825rem', fontWeight: 700 }}>
                <span>Proximity To Hazard Point:</span>
                <span className="mono-readout" style={{ color: state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-emerald)' }}>
                  {state.distance} cm ({state.zone})
                </span>
              </div>

              {/* Segmented bar */}
              <div style={{ display: 'flex', height: '14px', borderRadius: '9999px', overflow: 'hidden', backgroundColor: 'var(--color-soft-sage-dark)', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ flex: 1, backgroundColor: 'var(--color-coral)', opacity: state.zone === 'RESTRICTED' ? 1 : 0.35, transition: 'all 0.3s' }} title="Restricted Zone (< 30cm)" />
                <div style={{ flex: 1, backgroundColor: 'var(--color-amber)', opacity: state.zone === 'WARNING' ? 1 : 0.35, transition: 'all 0.3s' }} title="Warning Zone (30-50cm)" />
                <div style={{ flex: 2, backgroundColor: 'var(--color-emerald)', opacity: state.zone === 'NORMAL' ? 1 : 0.35, transition: 'all 0.3s' }} title="Normal Zone (> 50cm)" />
              </div>
            </div>

            {/* Quick status list */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', fontSize: '0.825rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: '#ffffff', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ color: 'var(--color-forest-muted)', fontSize: '0.725rem', fontWeight: 600 }}>RELAY MODULE</div>
                <div style={{ fontWeight: 800, marginTop: '0.2rem', color: state.relayStatus === 'ENERGIZED' ? 'var(--color-emerald)' : 'var(--color-coral)' }}>
                  {state.relayStatus}
                </div>
              </div>

              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: '#ffffff', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ color: 'var(--color-forest-muted)', fontSize: '0.725rem', fontWeight: 600 }}>ACOUSTIC BUZZER</div>
                <div style={{ fontWeight: 800, marginTop: '0.2rem', color: state.buzzerStatus === 'ON' ? 'var(--color-amber)' : 'var(--color-forest-text)' }}>
                  {state.buzzerStatus}
                </div>
              </div>

              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: '#ffffff', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ color: 'var(--color-forest-muted)', fontSize: '0.725rem', fontWeight: 600 }}>MANUAL RESET STATE</div>
                <div style={{ fontWeight: 800, marginTop: '0.2rem', color: state.resetRequired ? 'var(--color-coral)' : 'var(--color-emerald)' }}>
                  {state.resetRequired ? 'RESET REQUIRED' : 'NORMAL CLEAR'}
                </div>
              </div>

              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: '#ffffff', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ color: 'var(--color-forest-muted)', fontSize: '0.725rem', fontWeight: 600 }}>MICROCONTROLLER</div>
                <div style={{ fontWeight: 800, marginTop: '0.2rem', color: 'var(--color-deep-teal)' }}>
                  ESP32 DevKit V1
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(232, 223, 203, 0.6)', display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={() => setActivePage('control')}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              <Sliders size={16} />
              <span>Machine Controls</span>
            </button>
            <button
              onClick={openResetModal}
              disabled={!state.resetRequired}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              <RotateCcw size={16} />
              <span>Reset Interlock</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Safety Event Log Stream */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Clock size={20} color="var(--color-deep-teal)" />
            <span>Recent Safety Incident & Audit Log</span>
          </div>
          <button
            onClick={() => setActivePage('alerts')}
            className="btn btn-outline"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
          >
            <span>View Full Log ({alerts.length})</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-warm-cream-border)', color: 'var(--color-forest-muted)' }}>
                <th style={{ padding: '0.625rem 0.75rem', fontWeight: 700 }}>EVENT ID</th>
                <th style={{ padding: '0.625rem 0.75rem', fontWeight: 700 }}>TIMESTAMP</th>
                <th style={{ padding: '0.625rem 0.75rem', fontWeight: 700 }}>SEVERITY</th>
                <th style={{ padding: '0.625rem 0.75rem', fontWeight: 700 }}>EVENT DESCRIPTION</th>
                <th style={{ padding: '0.625rem 0.75rem', fontWeight: 700 }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {alerts.slice(0, 4).map((alert) => (
                <tr
                  key={alert.id}
                  style={{
                    borderBottom: '1px solid rgba(232, 223, 203, 0.4)',
                    backgroundColor: alert.severity === 'CRITICAL' ? 'rgba(230, 83, 83, 0.04)' : 'transparent'
                  }}
                >
                  <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-deep-teal)' }}>
                    {alert.id}
                  </td>
                  <td style={{ padding: '0.75rem', color: 'var(--color-forest-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                    {new Date(alert.timestamp).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span
                      className={`badge ${
                        alert.severity === 'CRITICAL' ? 'badge-danger' : alert.severity === 'WARNING' ? 'badge-warning' : 'badge-normal'
                      }`}
                      style={{ fontSize: '0.7rem' }}
                    >
                      {alert.severity}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-deep-teal)' }}>{alert.title}</div>
                    <div style={{ fontSize: '0.775rem', color: 'var(--color-forest-muted)' }}>{alert.description}</div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className="badge badge-teal" style={{ fontSize: '0.7rem' }}>
                      {alert.acknowledged ? 'ACKNOWLEDGED' : 'ACTIVE'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
