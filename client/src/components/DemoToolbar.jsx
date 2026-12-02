import React, { useState } from 'react';
import {
  Sparkles,
  Sliders,
  Play,
  Pause,
  AlertTriangle,
  RotateCcw,
  Zap,
  Unplug,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const DemoToolbar = () => {
  const {
    state,
    setDistance,
    setScenario,
    isWalkSimulating,
    setIsWalkSimulating,
    toggleSensorFault
  } = useSafety();

  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      aria-label="Demo Mode Controls"
      style={{
        backgroundColor: 'var(--color-warm-cream)',
        borderBottom: '2px solid var(--color-warm-cream-border)',
        boxShadow: '0 4px 15px rgba(22, 78, 80, 0.08)',
        padding: isCollapsed ? '0.5rem 1.75rem' : '0.875rem 1.75rem',
        transition: 'all 0.25s ease'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        {/* Prominent Demo Mode Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#fed7aa',
              color: '#9a3412',
              border: '1px solid #f97316',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.785rem',
              fontWeight: 800,
              letterSpacing: '0.04em'
            }}
          >
            <Sparkles size={14} />
            <span>DEMO MODE – SIMULATED SENSOR DATA</span>
          </div>

          <span style={{ fontSize: '0.8rem', color: 'var(--color-forest-muted)', display: isCollapsed ? 'none' : 'inline' }}>
            Interactive edge simulator for hardware-free evaluation
          </span>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setIsCollapsed(prev => !prev)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            background: 'none',
            border: 'none',
            color: 'var(--color-deep-teal)',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <span>{isCollapsed ? 'Show Simulator Controls' : 'Minimize Simulator'}</span>
          {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>
      </div>

      {!isCollapsed && (
        <div
          style={{
            marginTop: '0.875rem',
            paddingTop: '0.875rem',
            borderTop: '1px dashed var(--color-warm-cream-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
            flexWrap: 'wrap'
          }}
        >
          {/* Quick Scenario Preset Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--color-deep-teal)', marginRight: '0.25rem' }}>
              Test Scenarios:
            </span>

            <button
              onClick={() => setScenario('NORMAL')}
              className="btn btn-secondary"
              style={{
                fontSize: '0.775rem',
                padding: '0.4rem 0.75rem',
                border: state.activeScenario === 'NORMAL' && state.distance >= 100 ? '2px solid var(--color-emerald)' : '1px solid var(--color-warm-cream-border)',
                backgroundColor: state.distance >= 100 ? 'rgba(34, 160, 107, 0.15)' : '#ffffff'
              }}
            >
              <span className="status-dot safe" style={{ width: 6, height: 6 }} />
              Scenario 1: Normal (100 cm)
            </button>

            <button
              onClick={() => setScenario('WARNING')}
              className="btn btn-secondary"
              style={{
                fontSize: '0.775rem',
                padding: '0.4rem 0.75rem',
                border: state.distance <= 50 && state.distance > 30 ? '2px solid var(--color-amber)' : '1px solid var(--color-warm-cream-border)',
                backgroundColor: state.distance <= 50 && state.distance > 30 ? 'rgba(242, 169, 59, 0.15)' : '#ffffff'
              }}
            >
              <span className="status-dot warning" style={{ width: 6, height: 6 }} />
              Scenario 2: Warning (50 cm)
            </button>

            <button
              onClick={() => setScenario('RESTRICTED')}
              className="btn btn-secondary"
              style={{
                fontSize: '0.775rem',
                padding: '0.4rem 0.75rem',
                border: state.distance <= 30 ? '2px solid var(--color-coral)' : '1px solid var(--color-warm-cream-border)',
                backgroundColor: state.distance <= 30 ? 'rgba(230, 83, 83, 0.15)' : '#ffffff'
              }}
            >
              <span className="status-dot restricted" style={{ width: 6, height: 6 }} />
              Scenario 3: Restricted (25 cm)
            </button>

            <button
              onClick={() => setScenario('CLEARED')}
              className="btn btn-secondary"
              style={{
                fontSize: '0.775rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: '#ffffff'
              }}
            >
              <RotateCcw size={14} color="var(--color-turquoise)" />
              Scenario 4: Person Moves Away (120 cm)
            </button>
          </div>

          {/* Interactive Range Slider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', minWidth: '280px', flex: 1, maxWidth: '420px' }}>
            <span style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--color-deep-teal)', whiteSpace: 'nowrap' }}>
              Adjust Distance:
            </span>
            <input
              type="range"
              min="10"
              max="150"
              step="1"
              value={state.distance}
              onChange={(e) => setDistance(Number(e.target.value))}
              style={{
                flex: 1,
                accentColor: state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-turquoise)',
                cursor: 'pointer'
              }}
            />
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 800,
                fontSize: '0.95rem',
                color: state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-deep-teal)',
                minWidth: '58px',
                textAlign: 'right'
              }}
            >
              {state.distance} cm
            </span>
          </div>

          {/* Continuous Walk Cycle & Sensor Cable Fault Simulation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={() => setIsWalkSimulating(prev => !prev)}
              className="btn"
              style={{
                fontSize: '0.775rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: isWalkSimulating ? 'var(--color-deep-teal)' : '#ffffff',
                color: isWalkSimulating ? '#ffffff' : 'var(--color-deep-teal)',
                border: '1px solid var(--color-deep-teal)'
              }}
            >
              {isWalkSimulating ? <Pause size={14} /> : <Play size={14} />}
              <span>{isWalkSimulating ? 'Pause Walk Cycle' : 'Auto Walk Cycle'}</span>
            </button>

            <button
              onClick={toggleSensorFault}
              title="Test Sensor Fault Mode"
              className="btn"
              style={{
                fontSize: '0.775rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: !state.sensorConnected ? 'var(--color-coral)' : '#ffffff',
                color: !state.sensorConnected ? '#ffffff' : 'var(--color-coral)',
                border: '1px solid var(--color-coral)'
              }}
            >
              <Unplug size={14} />
              <span>{state.sensorConnected ? 'Simulate Fault' : 'Reconnect Sensor'}</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
