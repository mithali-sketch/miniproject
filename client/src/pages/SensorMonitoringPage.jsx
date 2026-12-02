import React from 'react';
import {
  Activity,
  Cpu,
  Wifi,
  WifiOff,
  Radio,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Unplug,
  CheckCircle2,
  TrendingUp,
  Sliders,
  Sparkles
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useSafety } from '../context/SafetyContext';

export const SensorMonitoringPage = () => {
  const { state, distanceHistory, toggleSensorFault } = useSafety();

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Page Title */}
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
              <Activity size={20} />
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-deep-teal)', letterSpacing: '-0.02em' }}>
              Sensor & Hardware Telemetry
            </h1>
          </div>
          <p style={{ fontSize: '0.825rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
            Detailed diagnostic metrics for HC-SR04 ultrasonic rangefinder and ESP32 DevKit V1 microcontroller.
          </p>
        </div>

        {/* Cable fault test button */}
        <button
          onClick={toggleSensorFault}
          className={`btn ${state.sensorConnected ? 'btn-outline' : 'btn-danger'}`}
          style={{ padding: '0.5rem 1rem' }}
        >
          <Unplug size={16} />
          <span>{state.sensorConnected ? 'Simulate Sensor Cable Disconnect' : 'Reconnect Ultrasonic Sensor'}</span>
        </button>
      </div>

      {/* Disconnect Warning Banner if disconnected */}
      {!state.sensorConnected && (
        <div
          style={{
            backgroundColor: 'var(--color-coral-bg)',
            border: '2px solid var(--color-coral)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: 'var(--color-coral)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <WifiOff size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--color-coral)' }}>
              HC-SR04 SENSOR DISCONNECTED / ECHO TIMEOUT FAULT
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-forest-text)', marginTop: '0.25rem' }}>
              The microcontroller has ceased receiving echo pulses from HC-SR04 pin 18.
              The safety interlock has engaged fail-safe cutoff and halted machine operation to prevent unmonitored worker hazards.
            </div>
          </div>
        </div>
      )}

      {/* Two Main Cards: HC-SR04 vs ESP32 DevKit */}
      <div className="grid-2">
        {/* HC-SR04 Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Radio size={20} color="var(--color-deep-teal)" />
              <span>HC-SR04 Ultrasonic Rangefinder</span>
            </div>
            <span className={`badge ${state.sensorConnected ? 'badge-normal' : 'badge-danger'}`}>
              {state.sensorConnected ? 'SENSOR ACTIVE' : 'DISCONNECTED'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>CURRENT DISTANCE</div>
              <div className="mono-readout" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-deep-teal)', marginTop: '0.2rem' }}>
                {state.distance} cm
              </div>
            </div>

            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>SENSOR HEALTH SCORE</div>
              <div className="mono-readout" style={{ fontSize: '1.6rem', fontWeight: 800, color: state.sensorConnected ? 'var(--color-emerald)' : 'var(--color-coral)', marginTop: '0.2rem' }}>
                {state.sensorConnected ? `${state.sensorMetrics.healthScore}%` : '0%'}
              </div>
            </div>

            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>PULSE ECHO TRANSIT</div>
              <div className="mono-readout" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-forest-text)', marginTop: '0.2rem' }}>
                {state.sensorConnected ? `${Math.round(state.distance * 58)} µs` : 'TIMEOUT'}
              </div>
            </div>

            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>ACOUSTIC JITTER</div>
              <div className="mono-readout" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-forest-text)', marginTop: '0.2rem' }}>
                ± {state.sensorMetrics.jitterMm} mm
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.775rem', color: 'var(--color-forest-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem', borderTop: '1px solid var(--color-warm-cream-border)', paddingTop: '0.875rem' }}>
            <div><strong>Pin Mapping:</strong> Trigger = GPIO 5 • Echo = GPIO 18</div>
            <div><strong>Speed of Sound Baseline:</strong> 343.2 m/s (at 22.5°C compensated)</div>
            <div><strong>Operational Beam Angle:</strong> 15 degrees conical coverage</div>
          </div>
        </div>

        {/* ESP32 DevKit V1 Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Cpu size={20} color="var(--color-deep-teal)" />
              <span>ESP32 DevKit V1 Edge Controller</span>
            </div>
            <span className={`badge ${state.esp32Connected ? 'badge-normal' : 'badge-warning'}`}>
              {state.esp32Connected ? 'HARDWARE ONLINE' : 'SIMULATED TWIN'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>DEVICE IP ADDRESS</div>
              <div className="mono-readout" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-deep-teal)', marginTop: '0.2rem' }}>
                {state.esp32Metadata.ip}
              </div>
            </div>

            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>WIFI SIGNAL (RSSI)</div>
              <div className="mono-readout" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-emerald)', marginTop: '0.2rem' }}>
                {state.esp32Metadata.rssi} dBm (Strong)
              </div>
            </div>

            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>FREE SRAM HEAP</div>
              <div className="mono-readout" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-forest-text)', marginTop: '0.2rem' }}>
                {Math.round(state.esp32Metadata.freeHeap / 1024)} KB
              </div>
            </div>

            <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>OPERATING MODE</div>
              <div className="mono-readout" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-turquoise)', marginTop: '0.2rem' }}>
                {state.operatingMode}
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.775rem', color: 'var(--color-forest-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem', borderTop: '1px solid var(--color-warm-cream-border)', paddingTop: '0.875rem' }}>
            <div><strong>Firmware Version:</strong> {state.esp32Metadata.firmware} (Dual Core Tensilica 240MHz)</div>
            <div><strong>MAC Address:</strong> {state.esp32Metadata.mac}</div>
            <div><strong>Last Heartbeat:</strong> {new Date(state.lastUpdated).toLocaleTimeString()}</div>
          </div>
        </div>
      </div>

      {/* Reading History Chart */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <TrendingUp size={20} color="var(--color-turquoise)" />
            <span>HC-SR04 Reading History & Signal Stability</span>
          </div>
          <span className="badge badge-teal">Live 20Hz Sampling</span>
        </div>

        <div style={{ height: '280px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={distanceHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis domain={[0, 160]} tick={{ fontSize: 10, fill: '#64748b' }} unit="cm" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-warm-cream-card)',
                  border: '1px solid var(--color-warm-cream-border)',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <ReferenceLine y={state.warningThreshold} stroke="var(--color-amber)" strokeDasharray="4 4" label={{ value: 'Warn Threshold (50cm)', fill: '#b45309', fontSize: 10 }} />
              <ReferenceLine y={state.restrictedThreshold} stroke="var(--color-coral)" strokeDasharray="4 4" label={{ value: 'Restricted Interlock (30cm)', fill: '#dc2626', fontSize: 10 }} />
              <Line type="monotone" dataKey="distance" stroke="var(--color-turquoise)" strokeWidth={2.5} dot={{ r: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
