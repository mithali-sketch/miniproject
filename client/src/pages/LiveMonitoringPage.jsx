import React, { useState } from 'react';
import {
  Radio,
  Power,
  Shield,
  Volume2,
  VolumeX,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Sliders,
  RotateCcw,
  Sparkles,
  Play,
  Pause,
  Info,
  Maximize2,
  Zap
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const LiveMonitoringPage = ({ openResetModal, setActivePage }) => {
  const {
    state,
    setDistance,
    setScenario,
    isWalkSimulating,
    setIsWalkSimulating,
    audioAlertEnabled,
    setAudioAlertEnabled
  } = useSafety();

  const [activeTab, setActiveTab] = useState('twin'); // 'twin' | 'specs'

  // Calculate percentage along the 0 - 150 cm visual rail
  // 0cm is at machine position (~12% left), 150cm is at (~88% left)
  const maxDistanceRange = 150;
  const clampedDistance = Math.min(Math.max(state.distance, 5), maxDistanceRange);
  const workerPercent = 12 + (clampedDistance / maxDistanceRange) * 76;

  // Thresholds as percentage along rail
  const restrictedPercent = 12 + (state.restrictedThreshold / maxDistanceRange) * 76;
  const warningPercent = 12 + (state.warningThreshold / maxDistanceRange) * 76;

  // Determine current status message format as strictly specified in Requirement 6
  let statusMessage = '';
  let statusBannerClass = '';
  if (state.zone === 'RESTRICTED') {
    statusMessage = `Distance: ${state.distance} cm  |  Status: RESTRICTED  |  Machine: STOPPED  |  Relay: DE-ENERGIZED (INTERLOCKED)`;
    statusBannerClass = 'banner-restricted';
  } else if (state.zone === 'WARNING') {
    statusMessage = `Distance: ${state.distance} cm  |  Status: WARNING  |  Buzzer: ON  |  Machine: RUNNING`;
    statusBannerClass = 'banner-warning';
  } else {
    statusMessage = `Distance: ${state.distance} cm  |  Status: NORMAL  |  Machine: RUNNING  |  Perimeter: SECURE`;
    statusBannerClass = 'banner-normal';
  }

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Header & Quick Presets */}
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
              <Radio size={20} />
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-deep-teal)', letterSpacing: '-0.02em' }}>
              Live Safety Monitoring Twin
            </h1>
          </div>
          <p style={{ fontSize: '0.825rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
            Interactive 2D spatial simulation of worker proximity, HC-SR04 ultrasonic echolocation, and relay interlock state.
          </p>
        </div>

        {/* Quick Scenario Preset Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setScenario('NORMAL')}
            className="btn btn-secondary"
            style={{
              fontSize: '0.8rem',
              padding: '0.45rem 0.85rem',
              backgroundColor: state.zone === 'NORMAL' ? 'var(--color-emerald-bg)' : '#ffffff',
              border: state.zone === 'NORMAL' ? '2px solid var(--color-emerald)' : '1px solid var(--color-warm-cream-border)'
            }}
          >
            <span className="status-dot safe" style={{ width: 7, height: 7 }} />
            Normal (100 cm)
          </button>

          <button
            onClick={() => setScenario('WARNING')}
            className="btn btn-secondary"
            style={{
              fontSize: '0.8rem',
              padding: '0.45rem 0.85rem',
              backgroundColor: state.zone === 'WARNING' ? 'var(--color-amber-bg)' : '#ffffff',
              border: state.zone === 'WARNING' ? '2px solid var(--color-amber)' : '1px solid var(--color-warm-cream-border)'
            }}
          >
            <span className="status-dot warning" style={{ width: 7, height: 7 }} />
            Warning (50 cm)
          </button>

          <button
            onClick={() => setScenario('RESTRICTED')}
            className="btn btn-secondary"
            style={{
              fontSize: '0.8rem',
              padding: '0.45rem 0.85rem',
              backgroundColor: state.zone === 'RESTRICTED' ? 'var(--color-coral-bg)' : '#ffffff',
              border: state.zone === 'RESTRICTED' ? '2px solid var(--color-coral)' : '1px solid var(--color-warm-cream-border)'
            }}
          >
            <span className="status-dot restricted" style={{ width: 7, height: 7 }} />
            Restricted (25 cm)
          </button>

          <button
            onClick={() => setScenario('CLEARED')}
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', backgroundColor: '#ffffff' }}
          >
            <RotateCcw size={15} color="var(--color-turquoise)" />
            Move Away (120 cm)
          </button>

          <button
            onClick={() => setIsWalkSimulating(prev => !prev)}
            className="btn btn-teal"
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
          >
            {isWalkSimulating ? <Pause size={15} /> : <Play size={15} />}
            <span>{isWalkSimulating ? 'Pause Walk' : 'Auto Walk Cycle'}</span>
          </button>
        </div>
      </div>

      {/* Prominent High-Visibility Status Banner (Requirement 6 Example Format) */}
      <div
        style={{
          padding: '1.125rem 1.75rem',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          backgroundColor:
            state.zone === 'RESTRICTED'
              ? 'var(--color-coral-bg)'
              : state.zone === 'WARNING'
              ? 'var(--color-amber-bg)'
              : 'var(--color-emerald-bg)',
          border: `2px solid ${
            state.zone === 'RESTRICTED'
              ? 'var(--color-coral)'
              : state.zone === 'WARNING'
              ? 'var(--color-amber)'
              : 'var(--color-emerald)'
          }`,
          boxShadow:
            state.zone === 'RESTRICTED'
              ? 'var(--shadow-danger)'
              : state.zone === 'WARNING'
              ? 'var(--shadow-warning)'
              : 'var(--shadow-safe)',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor:
                state.zone === 'RESTRICTED'
                  ? 'var(--color-coral)'
                  : state.zone === 'WARNING'
                  ? 'var(--color-amber)'
                  : 'var(--color-emerald)',
              color: state.zone === 'WARNING' ? '#234343' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {state.zone === 'RESTRICTED' ? (
              <AlertOctagon size={26} />
            ) : state.zone === 'WARNING' ? (
              <AlertTriangle size={26} />
            ) : (
              <CheckCircle2 size={26} />
            )}
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.05rem',
                fontWeight: 800,
                color:
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? '#9a3412'
                    : 'var(--color-emerald)',
                letterSpacing: '-0.01em'
              }}
            >
              {statusMessage}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-forest-text)', marginTop: '0.2rem' }}>
              {state.zone === 'RESTRICTED' && 'EMERGENCY INTERLOCK ENGAGED: Worker within danger radius. Motor halted via Relay.'}
              {state.zone === 'WARNING' && 'PROXIMITY CAUTION: Worker approaching machine. Audible warning buzzer active.'}
              {state.zone === 'NORMAL' && 'SAFE OPERATION: Worker maintained beyond warning threshold. DC motor running normally.'}
            </div>
          </div>
        </div>

        {/* Action Button if interlocked */}
        {state.resetRequired && (
          <button
            onClick={openResetModal}
            className="btn btn-danger"
            style={{ padding: '0.625rem 1.25rem', whiteSpace: 'nowrap' }}
          >
            <RotateCcw size={16} />
            <span>Manual Reset</span>
          </button>
        )}
      </div>

      {/* Main Interactive Digital Twin Panel */}
      <div
        className="card"
        style={{
          padding: '2rem 1.75rem',
          backgroundColor: '#ffffff',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-deep-teal)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Spatial Safety Cell (Calibrated 0 - 150 cm)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--color-coral)', fontWeight: 700 }}>
              <span className="status-dot restricted" style={{ width: 6, height: 6 }} /> Restricted (0 - {state.restrictedThreshold}cm)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#b45309', fontWeight: 700 }}>
              <span className="status-dot warning" style={{ width: 6, height: 6 }} /> Warning ({state.restrictedThreshold} - {state.warningThreshold}cm)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--color-emerald)', fontWeight: 700 }}>
              <span className="status-dot safe" style={{ width: 6, height: 6 }} /> Normal (&gt; {state.warningThreshold}cm)
            </span>
          </div>
        </div>

        {/* FACTORY STAGE / SVG CANVAS CONTAINER */}
        <div
          style={{
            height: '360px',
            backgroundColor: 'var(--color-soft-sage-light)',
            borderRadius: 'var(--radius-xl)',
            border: '2px solid var(--color-warm-cream-border)',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: 'inset 0 4px 12px rgba(22, 78, 80, 0.05)'
          }}
        >
          {/* Floor Industrial Grid Pattern */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'linear-gradient(to right, rgba(22, 78, 80, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(22, 78, 80, 0.06) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              pointerEvents: 'none'
            }}
          />

          {/* 3 Safety Zones Floor Shading */}
          {/* Restricted Zone Background (0% to restrictedPercent%) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: '50px',
              left: '12%',
              width: `${(state.restrictedThreshold / maxDistanceRange) * 76}%`,
              backgroundColor: 'rgba(230, 83, 83, 0.14)',
              borderRight: '3px dashed var(--color-coral)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: '10px',
              pointerEvents: 'none',
              transition: 'width 0.3s ease'
            }}
          >
            <span style={{ fontSize: '0.675rem', fontWeight: 800, color: 'var(--color-coral)', letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.85 }}>
              RESTRICTED ZONE (&lt; {state.restrictedThreshold} cm)
            </span>
          </div>

          {/* Warning Zone Background (restrictedPercent% to warningPercent%) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: '50px',
              left: `${restrictedPercent}%`,
              width: `${((state.warningThreshold - state.restrictedThreshold) / maxDistanceRange) * 76}%`,
              backgroundColor: 'rgba(242, 169, 59, 0.14)',
              borderRight: '3px dashed var(--color-amber)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: '10px',
              pointerEvents: 'none',
              transition: 'left 0.3s ease, width 0.3s ease'
            }}
          >
            <span style={{ fontSize: '0.675rem', fontWeight: 800, color: '#b45309', letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.85 }}>
              WARNING ZONE ({state.restrictedThreshold} - {state.warningThreshold} cm)
            </span>
          </div>

          {/* Normal Zone Background (warningPercent% to end) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: '50px',
              left: `${warningPercent}%`,
              right: '2%',
              backgroundColor: 'rgba(34, 160, 107, 0.08)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: '10px',
              pointerEvents: 'none',
              transition: 'left 0.3s ease'
            }}
          >
            <span style={{ fontSize: '0.675rem', fontWeight: 800, color: 'var(--color-emerald)', letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.85 }}>
              NORMAL OPERATING ZONE (&gt; {state.warningThreshold} cm)
            </span>
          </div>

          {/* MACHINE ILLUSTRATION (Stationed at Left, ~10%) */}
          <div
            style={{
              position: 'absolute',
              left: '20px',
              bottom: '60px',
              width: '120px',
              height: '220px',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            {/* Machine Top Warning Beacon */}
            <div
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                backgroundColor:
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? 'var(--color-amber)'
                    : 'var(--color-emerald)',
                boxShadow:
                  state.zone === 'RESTRICTED'
                    ? '0 0 20px var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? '0 0 15px var(--color-amber)'
                    : '0 0 10px var(--color-emerald)',
                marginBottom: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: state.zone === 'WARNING' ? '#234343' : '#ffffff',
                transition: 'all 0.3s ease'
              }}
              className={state.zone === 'RESTRICTED' ? 'wave-ring' : ''}
            >
              <Zap size={14} />
            </div>

            {/* Industrial Machine Main Body */}
            <div
              style={{
                width: '110px',
                height: '180px',
                backgroundColor: 'var(--color-deep-teal)',
                borderRadius: '14px 14px 6px 6px',
                border: '3px solid #0f3638',
                boxShadow: '0 8px 24px rgba(15, 54, 56, 0.35)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '10px 8px'
              }}
            >
              {/* Machine Brand Badge */}
              <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '4px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#5eead4', letterSpacing: '0.05em' }}>
                  DYNAMIC-CELL #1
                </span>
              </div>

              {/* ROTATING MOTOR / SPINDLE (Animated when RUNNING, Halted when STOPPED) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  margin: '8px 0'
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    backgroundColor: state.machineStatus === 'RUNNING' ? 'rgba(34, 160, 107, 0.2)' : 'rgba(230, 83, 83, 0.2)',
                    border: `2px solid ${state.machineStatus === 'RUNNING' ? 'var(--color-emerald)' : 'var(--color-coral)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative'
                  }}
                >
                  <svg
                    viewBox="0 0 100 100"
                    width="44"
                    height="44"
                    className={state.machineStatus === 'RUNNING' ? 'motor-spinning' : ''}
                    style={{ transition: 'all 0.2s' }}
                  >
                    {/* Industrial Saw/Spindle Blades */}
                    <circle cx="50" cy="50" r="14" fill="#ffffff" />
                    <line x1="50" y1="10" x2="50" y2="90" stroke="#f2a93b" strokeWidth="6" strokeLinecap="round" />
                    <line x1="10" y1="50" x2="90" y2="50" stroke="#f2a93b" strokeWidth="6" strokeLinecap="round" />
                    <line x1="22" y1="22" x2="78" y2="78" stroke="#f2a93b" strokeWidth="6" strokeLinecap="round" />
                    <line x1="22" y1="78" x2="78" y2="22" stroke="#f2a93b" strokeWidth="6" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="8" fill="#164e50" />
                  </svg>
                </div>

                <div
                  style={{
                    fontSize: '0.625rem',
                    fontWeight: 800,
                    color: state.machineStatus === 'RUNNING' ? 'var(--color-emerald)' : 'var(--color-coral)',
                    marginTop: '4px',
                    textTransform: 'uppercase'
                  }}
                >
                  {state.machineStatus === 'RUNNING' ? 'MOTOR: RUNNING' : 'MOTOR: HALTED'}
                </div>
              </div>

              {/* HC-SR04 Ultrasonic Sensor Mounted on Machine Face */}
              <div
                style={{
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  padding: '4px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid #475569'
                }}
              >
                <div style={{ fontSize: '0.55rem', color: '#94a3b8', fontWeight: 700 }}>HC-SR04</div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {/* Two ultrasonic transducer eyes */}
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#cbd5e1', border: '1px solid #64748b' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#cbd5e1', border: '1px solid #64748b' }} />
                </div>
              </div>

              {/* ESP32 Edge Interlock Microcontroller Pill */}
              <div
                style={{
                  fontSize: '0.6rem',
                  color: '#ffffff',
                  textAlign: 'center',
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  padding: '3px 0',
                  borderRadius: '4px',
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                <span className={`status-dot ${state.relayStatus === 'ENERGIZED' ? 'safe' : 'restricted'}`} style={{ width: 5, height: 5 }} />
                <span>RELAY {state.relayStatus === 'ENERGIZED' ? 'CLOSED' : 'OPEN'}</span>
              </div>
            </div>

            {/* Heavy Base Support */}
            <div
              style={{
                width: '120px',
                height: '14px',
                backgroundColor: '#0f3638',
                borderRadius: '0 0 6px 6px',
                borderTop: '2px solid rgba(255, 255, 255, 0.1)'
              }}
            />
          </div>

          {/* ANIMATED ULTRASONIC PING RAYS FROM SENSOR TO WORKER */}
          <div
            style={{
              position: 'absolute',
              left: '140px',
              top: '190px',
              width: `${Math.max(10, (clampedDistance / maxDistanceRange) * 76 * 10 - 20)}px`,
              maxWidth: `calc(${workerPercent}% - 140px)`,
              height: '30px',
              pointerEvents: 'none',
              zIndex: 5,
              display: 'flex',
              alignItems: 'center',
              transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Pulsing Concentric Acoustic Waves */}
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                border: `2px solid ${state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-turquoise)'}`,
                borderLeftColor: 'transparent',
                borderBottomColor: 'transparent',
                transform: 'rotate(45deg)',
                animation: 'ultrasonic-wave 1.2s ease-out infinite'
              }}
            />
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                border: `2px solid ${state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-turquoise)'}`,
                borderLeftColor: 'transparent',
                borderBottomColor: 'transparent',
                transform: 'rotate(45deg)',
                animation: 'ultrasonic-wave 1.2s ease-out infinite',
                animationDelay: '0.4s'
              }}
            />

            {/* Measurement Laser Line */}
            <div
              style={{
                flex: 1,
                height: '2px',
                background: `linear-gradient(to right, ${
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? 'var(--color-amber)'
                    : 'var(--color-turquoise)'
                }, transparent)`,
                borderBottom: `2px dashed ${
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? 'var(--color-amber)'
                    : 'var(--color-turquoise)'
                }`
              }}
            />
          </div>

          {/* DISTANCE FLOATING RULER BADGE (Positioned between machine and worker) */}
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(workerPercent - 8, Math.max(22, (workerPercent + 12) / 2))}%`,
              top: '145px',
              transform: 'translateX(-50%)',
              zIndex: 20,
              backgroundColor: '#ffffff',
              border: `2px solid ${
                state.zone === 'RESTRICTED'
                  ? 'var(--color-coral)'
                  : state.zone === 'WARNING'
                  ? 'var(--color-amber)'
                  : 'var(--color-turquoise)'
              }`,
              borderRadius: '9999px',
              padding: '4px 12px',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'left 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <span style={{ fontSize: '0.7rem', color: 'var(--color-forest-muted)', fontWeight: 600 }}>HC-SR04:</span>
            <span
              className="mono-readout"
              style={{
                fontSize: '0.9rem',
                fontWeight: 800,
                color:
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? '#9a3412'
                    : 'var(--color-deep-teal)'
              }}
            >
              {state.distance} cm
            </span>
          </div>

          {/* WORKER / PERSON ILLUSTRATION (Moves dynamically based on distance) */}
          <div
            style={{
              position: 'absolute',
              left: `${workerPercent}%`,
              bottom: '60px',
              transform: 'translateX(-50%)',
              zIndex: 15,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transition: 'left 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              cursor: 'grab'
            }}
          >
            {/* Worker Tag */}
            <div
              style={{
                backgroundColor:
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? 'var(--color-amber)'
                    : 'var(--color-deep-teal)',
                color: state.zone === 'WARNING' ? '#234343' : '#ffffff',
                fontSize: '0.65rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '4px',
                marginBottom: '6px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                whiteSpace: 'nowrap'
              }}
            >
              {state.zone === 'RESTRICTED' ? 'IN HAZARD AREA' : state.zone === 'WARNING' ? 'APPROACHING' : 'PERSONNEL (SAFE)'}
            </div>

            {/* SVG Industrial Worker with Hardhat & Hi-Vis Safety Vest */}
            <svg viewBox="0 0 80 160" width="60" height="130">
              {/* Hardhat */}
              <path d="M22 28 C22 14, 58 14, 58 28 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
              <rect x="18" y="26" width="44" height="5" rx="2" fill="#ca8a04" />

              {/* Head */}
              <circle cx="40" cy="38" r="12" fill="#fed7aa" />

              {/* Torso / Hi-Vis Safety Vest */}
              <path d="M24 50 L56 50 L60 95 L20 95 Z" fill="#22c55e" stroke="#16a34a" strokeWidth="1.5" />
              {/* Retroreflective stripes on vest */}
              <rect x="23" y="66" width="34" height="6" fill="#f8fafc" />
              <line x1="32" y1="50" x2="32" y2="95" stroke="#f8fafc" strokeWidth="4" />
              <line x1="48" y1="50" x2="48" y2="95" stroke="#f8fafc" strokeWidth="4" />

              {/* Arms */}
              <path d="M24 54 L12 85" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
              <path d="M56 54 L68 85" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />

              {/* Industrial Work Pants */}
              <rect x="25" y="95" width="13" height="42" fill="#1e3a8a" rx="2" />
              <rect x="42" y="95" width="13" height="42" fill="#1e3a8a" rx="2" />

              {/* Safety Steel-Toe Boots */}
              <rect x="20" y="134" width="18" height="12" rx="3" fill="#334155" />
              <rect x="42" y="134" width="18" height="12" rx="3" fill="#334155" />
            </svg>

            {/* Worker Shadow */}
            <div
              style={{
                width: '48px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
                filter: 'blur(2px)',
                marginTop: '-4px'
              }}
            />
          </div>

          {/* CALIBRATED FLOOR RULER / DISTANCE SCALE BAR (Bottom) */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: '12%',
              right: '2%',
              height: '46px',
              borderTop: '2px solid var(--color-warm-cream-border)',
              backgroundColor: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 10px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--color-forest-muted)',
              zIndex: 10
            }}
          >
            <span>0 cm (Machine)</span>
            <span style={{ color: 'var(--color-coral)' }}>▲ 25 cm (Stop)</span>
            <span style={{ color: '#b45309' }}>▲ 50 cm (Warn)</span>
            <span>75 cm</span>
            <span>100 cm</span>
            <span>125 cm</span>
            <span>150 cm</span>
          </div>
        </div>

        {/* Real-time Slider Controller Under the Stage */}
        <div
          style={{
            marginTop: '1.5rem',
            padding: '1.25rem',
            backgroundColor: 'var(--color-warm-cream)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-warm-cream-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ minWidth: '180px' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-deep-teal)' }}>
              Interactive Distance Slider:
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
              Drag to test zone transitions live
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '240px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <input
              type="range"
              min="10"
              max="150"
              value={state.distance}
              onChange={(e) => setDistance(Number(e.target.value))}
              style={{
                width: '100%',
                height: '8px',
                accentColor:
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? 'var(--color-amber)'
                    : 'var(--color-turquoise)',
                cursor: 'pointer'
              }}
            />
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.15rem',
                fontWeight: 800,
                minWidth: '70px',
                color:
                  state.zone === 'RESTRICTED'
                    ? 'var(--color-coral)'
                    : state.zone === 'WARNING'
                    ? '#9a3412'
                    : 'var(--color-deep-teal)'
              }}
            >
              {state.distance} cm
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => setAudioAlertEnabled(prev => !prev)}
              className="btn btn-secondary"
              style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
            >
              {audioAlertEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{audioAlertEnabled ? 'Buzzer Audio On' : 'Buzzer Muted'}</span>
            </button>

            {state.resetRequired && (
              <button
                onClick={openResetModal}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
              >
                <RotateCcw size={16} />
                <span>Reset Machine</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Clear Zone Explanation Cards (Requirement 6: Clearly explain what each zone means) */}
      <div className="grid-3">
        {/* GREEN / NORMAL ZONE */}
        <div
          className="card"
          style={{
            borderLeft: '5px solid var(--color-emerald)',
            backgroundColor: 'var(--color-warm-cream-card)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-emerald-bg)',
                color: 'var(--color-emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CheckCircle2 size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--color-emerald)' }}>
                GREEN ZONE (NORMAL)
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontFamily: 'var(--font-mono)' }}>
                Distance &gt; {state.warningThreshold} cm
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.825rem', color: 'var(--color-forest-text)', lineHeight: 1.5 }}>
            Safe operating condition. Worker is at an ergonomically safe clearance from the machine's moving parts.
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-warm-cream-border)', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div><strong>Machine:</strong> RUNNING (DC Motor spinning)</div>
            <div><strong>Relay Module:</strong> ENERGIZED (NO Closed)</div>
            <div><strong>Buzzer:</strong> OFF (Quiet)</div>
            <div><strong>Green LED:</strong> ON (Steady glow)</div>
          </div>
        </div>

        {/* YELLOW / WARNING ZONE */}
        <div
          className="card"
          style={{
            borderLeft: '5px solid var(--color-amber)',
            backgroundColor: 'var(--color-warm-cream-card)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-amber-bg)',
                color: '#9a3412',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#9a3412' }}>
                YELLOW ZONE (WARNING)
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontFamily: 'var(--font-mono)' }}>
                {state.restrictedThreshold} cm &lt; Distance ≤ {state.warningThreshold} cm
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.825rem', color: 'var(--color-forest-text)', lineHeight: 1.5 }}>
            Warning condition. A person is approaching the machine hazard envelope. Proximity alerts caution the worker to maintain safe separation.
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-warm-cream-border)', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div><strong>Machine:</strong> RUNNING (Caution active)</div>
            <div><strong>Relay Module:</strong> ENERGIZED</div>
            <div><strong>Buzzer:</strong> ACTIVATED (Pulsing acoustic tone)</div>
            <div><strong>Amber LED:</strong> BLINKING (Warning cadence)</div>
          </div>
        </div>

        {/* RED / RESTRICTED ZONE */}
        <div
          className="card"
          style={{
            borderLeft: '5px solid var(--color-coral)',
            backgroundColor: 'var(--color-warm-cream-card)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-coral-bg)',
                color: 'var(--color-coral)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertOctagon size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--color-coral)' }}>
                RED ZONE (RESTRICTED)
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', fontFamily: 'var(--font-mono)' }}>
                Distance ≤ {state.restrictedThreshold} cm
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.825rem', color: 'var(--color-forest-text)', lineHeight: 1.5 }}>
            Restricted danger condition. A person has entered the dangerous proximity area. Automated machine interlock engages to prevent injury.
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-warm-cream-border)', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div><strong>Machine:</strong> STOPPED (Automated Interlock)</div>
            <div><strong>Relay Module:</strong> DE-ENERGIZED (Circuit Cut)</div>
            <div><strong>Buzzer:</strong> CONTINUOUS RAPID ALARM</div>
            <div><strong>Manual Reset:</strong> STRICTLY REQUIRED</div>
          </div>
        </div>
      </div>
    </div>
  );
};
