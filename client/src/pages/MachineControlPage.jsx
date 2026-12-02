import React, { useState } from 'react';
import {
  Sliders,
  Power,
  RotateCcw,
  Shield,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Lock,
  Unlock,
  Cpu,
  Zap,
  Info,
  Layers,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const MachineControlPage = ({ openResetModal }) => {
  const { state, toggleMachine, setScenario } = useSafety();
  const [toggleLoading, setToggleLoading] = useState(false);

  const isRestrictedActive = state.distance <= state.restrictedThreshold;
  const canManualReset = !isRestrictedActive && state.sensorConnected;

  const handleToggleSwitch = async () => {
    setToggleLoading(true);
    await toggleMachine();
    setToggleLoading(false);
  };

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Page Header */}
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
            <Sliders size={20} />
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-deep-teal)', letterSpacing: '-0.02em' }}>
            Machine Safety Interlock & Control Panel
          </h1>
        </div>
        <p style={{ fontSize: '0.825rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
          Hardware interlock state, physical toggle switch telemetry, and compliant post-incursion reset procedures.
        </p>
      </div>

      {/* Safety Interlock Priority Notice */}
      <div
        style={{
          padding: '1rem 1.25rem',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--color-warm-cream)',
          border: '1px solid var(--color-warm-cream-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}
      >
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            backgroundColor: 'var(--color-deep-teal)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Shield size={20} />
        </div>
        <div style={{ fontSize: '0.825rem', color: 'var(--color-forest-text)' }}>
          <strong style={{ color: 'var(--color-deep-teal)' }}>Dual-Layer Industrial Safety Enforcement:</strong> Dashboard commands are strictly governed by hardware safety interlocks. When a restricted zone breach is active, software overrides are inhibited until personnel evacuate and physical safety verification is satisfied.
        </div>
      </div>

      {/* Control Grid */}
      <div className="grid-2">
        {/* Machine State & Power Switch */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Power size={20} color="var(--color-deep-teal)" />
              <span>Machine Power & Hardware Toggle</span>
            </div>
            <span className={`badge ${state.machineStatus === 'RUNNING' ? 'badge-normal' : 'badge-danger'}`}>
              {state.machineStatus}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Status indicator row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-deep-teal)' }}>
                  Hardware Power Switch
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
                  Simulates the physical SPST machine enable switch
                </div>
              </div>

              <button
                onClick={handleToggleSwitch}
                disabled={toggleLoading}
                className={`btn ${state.machineSwitch === 'ON' ? 'btn-teal' : 'btn-secondary'}`}
                style={{ padding: '0.5rem 1rem' }}
              >
                {state.machineSwitch === 'ON' ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                <span>{state.machineSwitch === 'ON' ? 'SWITCH IS ON' : 'SWITCH IS OFF'}</span>
              </button>
            </div>

            {/* Operating Mode */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-deep-teal)' }}>
                  Operating Mode
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
                  Current autonomous safety loop protocol
                </div>
              </div>

              <span className="badge badge-purple" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                <Cpu size={14} /> {state.operatingMode}
              </span>
            </div>

            {/* Relay Status */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-deep-teal)' }}>
                  Electromechanical Relay Module
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
                  Connected to ESP32 GPIO 26 • Controls 12V DC Motor Power
                </div>
              </div>

              <span className={`badge ${state.relayStatus === 'ENERGIZED' ? 'badge-normal' : 'badge-danger'}`} style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                <Zap size={14} /> {state.relayStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Manual Reset & Safety Interlock Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header">
              <div className="card-title">
                <RotateCcw size={20} color="var(--color-coral)" />
                <span>Automated Interlock Reset Protocol</span>
              </div>
              <span className={`badge ${state.resetRequired ? 'badge-danger' : 'badge-normal'}`}>
                {state.resetRequired ? 'INTERLOCK ACTIVE' : 'SYSTEM CLEAR'}
              </span>
            </div>

            {/* Interlock explanation */}
            <div style={{ fontSize: '0.85rem', color: 'var(--color-forest-text)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              Following a restricted zone event, the machine DC motor is automatically de-energized.
              Safety regulations require that the hazard area be <strong>physically evacuated</strong> (&gt; {state.restrictedThreshold} cm) before an authorized operator can execute a manual reset.
            </div>

            {/* Live clearance status box */}
            <div
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isRestrictedActive ? 'var(--color-coral-bg)' : 'var(--color-emerald-bg)',
                border: `1px solid ${isRestrictedActive ? 'var(--color-coral-border)' : 'var(--color-emerald-border)'}`,
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              {isRestrictedActive ? (
                <Lock size={22} color="var(--color-coral)" />
              ) : (
                <Unlock size={22} color="var(--color-emerald)" />
              )}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: isRestrictedActive ? 'var(--color-coral)' : 'var(--color-emerald)' }}>
                  {isRestrictedActive ? 'RESET INHIBITED: Hazard In Restricted Zone' : 'PERIMETER CLEAR: Ready for Manual Reset'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-text)' }}>
                  Current distance: <strong>{state.distance} cm</strong> • Minimum clearance threshold: <strong>&gt; {state.restrictedThreshold} cm</strong>
                </div>
              </div>
            </div>

            {/* Threshold Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: '#ffffff', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>WARNING THRESHOLD</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#b45309' }}>{state.warningThreshold} cm</div>
              </div>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: '#ffffff', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>RESTRICTED THRESHOLD</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-coral)' }}>{state.restrictedThreshold} cm</div>
              </div>
            </div>
          </div>

          {/* Reset Action Button */}
          <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--color-warm-cream-border)' }}>
            <button
              onClick={openResetModal}
              disabled={!state.resetRequired || isRestrictedActive}
              className={`btn ${canManualReset && state.resetRequired ? 'btn-danger' : 'btn-secondary'}`}
              style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem' }}
            >
              <RotateCcw size={18} />
              <span>
                {!state.resetRequired
                  ? 'Machine Operating Normally (No Reset Needed)'
                  : isRestrictedActive
                  ? 'Reset Inhibited (Evacuate Restricted Zone First)'
                  : 'Execute Authorized Manual Reset'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Hardware Signals vs Dashboard Commands Clarification Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Cpu size={20} color="var(--color-deep-teal)" />
            <span>Architecture: Hardware Signals vs Dashboard Commands</span>
          </div>
        </div>

        <div className="grid-3" style={{ fontSize: '0.825rem', lineHeight: 1.5 }}>
          <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
            <div style={{ fontWeight: 800, color: 'var(--color-deep-teal)', marginBottom: '0.35rem' }}>
              1. Edge Firmware Autonomy
            </div>
            <div>
              The ESP32 runs an autonomous control loop (10-20 pings/sec). If a person breaches the 30cm restricted zone, the ESP32 hardware directly pulls GPIO 26 LOW to trip the relay in &lt;15ms without waiting for WiFi or web dashboard confirmation.
            </div>
          </div>

          <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
            <div style={{ fontWeight: 800, color: 'var(--color-deep-teal)', marginBottom: '0.35rem' }}>
              2. Anti-Bypass Interlock
            </div>
            <div>
              The web dashboard cannot restart the machine if the ultrasonic sensor still detects an object within the danger envelope. Safety interlock clearance is verified at both the edge controller and server API layers.
            </div>
          </div>

          <div style={{ padding: '0.875rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
            <div style={{ fontWeight: 800, color: 'var(--color-deep-teal)', marginBottom: '0.35rem' }}>
              3. Push Button Synchrony
            </div>
            <div>
              In physical deployment, the operator can also press the physical tactile push button on ESP32 GPIO 4. Both the physical button and dashboard reset trigger the exact same audited safety clearance procedure.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
