import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Sliders,
  Volume2,
  VolumeX,
  Cpu,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Layers,
  Palette
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const SettingsPage = () => {
  const { state, updateSettings, audioAlertEnabled, setAudioAlertEnabled } = useSafety();

  // Local form state
  const [warningThreshold, setWarningThreshold] = useState(state.warningThreshold);
  const [restrictedThreshold, setRestrictedThreshold] = useState(state.restrictedThreshold);
  const [operatingMode, setOperatingMode] = useState(state.operatingMode);
  const [sampleRate, setSampleRate] = useState(20); // Hz
  const [buzzerVolume, setBuzzerVolume] = useState(80);
  const [validationError, setValidationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Validate changes
  const handleValidateAndPrompt = (e) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMessage('');

    const warn = Number(warningThreshold);
    const rest = Number(restrictedThreshold);

    if (isNaN(warn) || isNaN(rest)) {
      setValidationError('Thresholds must be valid numbers.');
      return;
    }

    // MANDATORY VALIDATION: Do not allow the restricted threshold to exceed the warning threshold!
    if (rest >= warn) {
      setValidationError('Validation Error: Restricted Zone threshold MUST be strictly less than the Warning Zone threshold!');
      return;
    }

    if (rest < 10) {
      setValidationError('Restricted threshold cannot be less than 10 cm (HC-SR04 blind zone limit).');
      return;
    }

    if (warn > 300) {
      setValidationError('Warning threshold cannot exceed 300 cm.');
      return;
    }

    // Show confirmation modal
    setShowConfirmModal(true);
  };

  const handleApplyChanges = async () => {
    setIsSaving(true);
    setValidationError('');
    const res = await updateSettings({
      warningThreshold: Number(warningThreshold),
      restrictedThreshold: Number(restrictedThreshold),
      operatingMode
    });
    setIsSaving(false);
    setShowConfirmModal(false);

    if (res.success) {
      setSuccessMessage('Safety configuration successfully applied and synced with edge controller.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setValidationError(res.message || 'Failed to update configuration.');
    }
  };

  const handleResetDefaults = () => {
    setWarningThreshold(50);
    setRestrictedThreshold(30);
    setOperatingMode('AUTOMATIC');
    setSampleRate(20);
    setValidationError('');
  };

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header */}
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
            <Settings size={20} />
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-deep-teal)', letterSpacing: '-0.02em' }}>
            System Settings & Safety Thresholds
          </h1>
        </div>
        <p style={{ fontSize: '0.825rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
          Calibrate adaptive perimeter boundaries, buzzer acoustic feedback, and machine operating modes.
        </p>
      </div>

      {validationError && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'var(--color-coral-bg)',
            border: '2px solid var(--color-coral)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-coral)',
            fontSize: '0.85rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <AlertTriangle size={18} />
          <span>{validationError}</span>
        </div>
      )}

      {successMessage && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'var(--color-emerald-bg)',
            border: '2px solid var(--color-emerald)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-emerald)',
            fontSize: '0.85rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleValidateAndPrompt}>
        <div className="grid-2">
          {/* Safety Distance Thresholds Configuration */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Shield size={20} color="var(--color-deep-teal)" />
                <span>Adaptive Safety Thresholds</span>
              </div>
              <span className="badge badge-teal">Calibrated (cm)</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Warning Threshold */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    Warning Distance Threshold (Yellow Zone):
                  </label>
                  <span className="mono-readout" style={{ fontWeight: 800, color: '#b45309' }}>
                    {warningThreshold} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="35"
                  max="150"
                  step="5"
                  value={warningThreshold}
                  onChange={(e) => setWarningThreshold(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-amber)', cursor: 'pointer' }}
                />
                <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
                  Personnel within this distance will trigger the acoustic buzzer and caution strobe. (Default: 50 cm)
                </div>
              </div>

              {/* Restricted Threshold */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    Restricted Distance Threshold (Red Zone):
                  </label>
                  <span className="mono-readout" style={{ fontWeight: 800, color: 'var(--color-coral)' }}>
                    {restrictedThreshold} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="80"
                  step="5"
                  value={restrictedThreshold}
                  onChange={(e) => setRestrictedThreshold(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-coral)', cursor: 'pointer' }}
                />
                <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
                  Crossing this perimeter immediately trips the relay and shuts down the machine. Must be strictly less than warning threshold. (Default: 30 cm)
                </div>
              </div>

              {/* Visual Zone preview bar */}
              <div style={{ marginTop: '0.5rem', padding: '0.75rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warm-cream-border)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-deep-teal)', marginBottom: '0.5rem' }}>
                  Active Threshold Relationship Preview:
                </div>
                <div style={{ display: 'flex', height: '12px', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div style={{ width: `${(restrictedThreshold / 150) * 100}%`, backgroundColor: 'var(--color-coral)' }} title="Restricted" />
                  <div style={{ width: `${((warningThreshold - restrictedThreshold) / 150) * 100}%`, backgroundColor: 'var(--color-amber)' }} title="Warning" />
                  <div style={{ flex: 1, backgroundColor: 'var(--color-emerald)' }} title="Safe Normal" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem', fontFamily: 'var(--font-mono)' }}>
                  <span>0 cm</span>
                  <span style={{ color: 'var(--color-coral)' }}>{restrictedThreshold} cm</span>
                  <span style={{ color: '#b45309' }}>{warningThreshold} cm</span>
                  <span>150 cm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Machine Operating Mode & Hardware Configuration */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Cpu size={20} color="var(--color-deep-teal)" />
                <span>Machine & Sensor Configuration</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Operating Mode */}
              <div className="form-group">
                <label className="form-label">Machine Operating Mode:</label>
                <select
                  className="form-select"
                  value={operatingMode}
                  onChange={(e) => setOperatingMode(e.target.value)}
                >
                  <option value="AUTOMATIC">Automatic Safety Interlock Mode (Production)</option>
                  <option value="INSPECTION">Inspection / Setup Mode (Slow Spindle)</option>
                  <option value="MAINTENANCE">Maintenance Lockout / Tagout (LOTO)</option>
                </select>
                <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
                  Defines edge firmware response profile upon proximity detection.
                </div>
              </div>

              {/* Sensor Ping Rate */}
              <div className="form-group">
                <label className="form-label">HC-SR04 Ping Sampling Frequency:</label>
                <select
                  className="form-select"
                  value={sampleRate}
                  onChange={(e) => setSampleRate(Number(e.target.value))}
                >
                  <option value={10}>10 Hz (100 ms interval - Standard Industrial)</option>
                  <option value={20}>20 Hz (50 ms interval - High Responsiveness)</option>
                  <option value={30}>30 Hz (33 ms interval - Fast Conveyor)</option>
                </select>
              </div>

              {/* Buzzer Sound Configuration */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Acoustic Buzzer Alert:</label>
                  <button
                    type="button"
                    onClick={() => setAudioAlertEnabled(prev => !prev)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                  >
                    {audioAlertEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                    <span>{audioAlertEnabled ? 'Enabled' : 'Muted'}</span>
                  </button>
                </div>
                <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)' }}>
                  Active piezo buzzer mounted on ESP32 GPIO 19. Pulses in warning zone and sounds rapid alarm in restricted zone.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="btn btn-secondary"
          >
            <RotateCcw size={16} />
            <span>Reset To Factory Defaults</span>
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '0.65rem 1.5rem' }}
          >
            <Save size={16} />
            <span>Save & Apply Settings</span>
          </button>
        </div>
      </form>

      {/* Confirmation Modal before applying configuration */}
      {showConfirmModal && (
        <div className="modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-turquoise-subtle)',
                  color: 'var(--color-turquoise)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Shield size={22} />
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-deep-teal)' }}>
                  Confirm Safety Parameter Changes
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
                  New configuration will be written to ESP32 Flash memory
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', padding: '1rem', border: '1px solid var(--color-warm-cream-border)', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
              <div><strong>Warning Threshold:</strong> {warningThreshold} cm</div>
              <div style={{ marginTop: '0.25rem' }}><strong>Restricted Threshold:</strong> {restrictedThreshold} cm</div>
              <div style={{ marginTop: '0.25rem' }}><strong>Operating Mode:</strong> {operatingMode}</div>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--color-forest-muted)', marginBottom: '1.5rem' }}>
              Are you sure you wish to apply these safety perimeter limits to the active production cell?
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyChanges}
                disabled={isSaving}
                className="btn btn-primary"
              >
                {isSaving ? 'Applying...' : 'Confirm & Deploy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
