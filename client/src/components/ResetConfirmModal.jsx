import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle,
  AlertTriangle,
  ShieldAlert,
  X,
  Lock,
  Unlock,
  RotateCcw
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const ResetConfirmModal = ({ isOpen, onClose }) => {
  const { state, manualReset, user } = useSafety();
  const [operatorNotes, setOperatorNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const isHazardPresent = state.distance <= state.restrictedThreshold;
  const isSensorOffline = !state.sensorConnected;
  const canReset = !isHazardPresent && !isSensorOffline;

  const handleConfirmReset = async () => {
    if (!canReset) return;
    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    const res = await manualReset(user?.name || 'Operator (Authorized)');
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => {
        onClose();
        setSuccessMessage('');
      }, 1500);
    } else {
      setErrorMessage(res.message || 'Reset authorization rejected.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: canReset ? 'rgba(34, 160, 107, 0.15)' : 'rgba(230, 83, 83, 0.15)',
                color: canReset ? 'var(--color-emerald)' : 'var(--color-coral)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {canReset ? <Unlock size={22} /> : <Lock size={22} />}
            </div>
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-deep-teal)' }}>
                Machine Interlock Reset
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)' }}>
                Safety Procedure ISO 13849-1 Interlock Authorization
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-forest-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Hazard Condition Banner */}
        {isHazardPresent ? (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-coral-bg)',
              border: '2px solid var(--color-coral-border)',
              marginBottom: '1.25rem',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start'
            }}
          >
            <AlertOctagon size={24} color="var(--color-coral)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--color-coral)', textTransform: 'uppercase' }}>
                Reset Inhibit: Hazard Detected In Restricted Zone!
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-forest-text)', marginTop: '0.25rem', lineHeight: 1.4 }}>
                Current distance is <strong>{state.distance} cm</strong>, which is within the critical hazard threshold (≤ {state.restrictedThreshold} cm).
                The physical relay interlock CANNOT be reset while personnel are in the restricted zone.
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-coral)', fontWeight: 700, marginTop: '0.5rem' }}>
                Action Required: Personnel must evacuate beyond {state.restrictedThreshold} cm before reset.
              </div>
            </div>
          </div>
        ) : isSensorOffline ? (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-coral-bg)',
              border: '2px solid var(--color-coral-border)',
              marginBottom: '1.25rem',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start'
            }}
          >
            <ShieldAlert size={24} color="var(--color-coral)" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--color-coral)' }}>
                Sensor Offline Fault
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-forest-text)', marginTop: '0.25rem' }}>
                HC-SR04 ultrasonic echo signal is absent. Reconnect the sensor cable to restore telemetry before resetting.
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-emerald-bg)',
              border: '1px solid var(--color-emerald-border)',
              marginBottom: '1.25rem',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'center'
            }}
          >
            <CheckCircle size={22} color="var(--color-emerald)" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--color-emerald)' }}>
                Perimeter Verified Clear ({state.distance} cm)
              </div>
              <div style={{ fontSize: '0.775rem', color: 'var(--color-forest-text)' }}>
                Worker distance ({state.distance} cm) is outside the restricted radius (&gt; {state.restrictedThreshold} cm). Ready to re-energize relay.
              </div>
            </div>
          </div>
        )}

        {/* Verification Checklist */}
        <div style={{ marginBottom: '1.25rem', fontSize: '0.825rem' }}>
          <div style={{ fontWeight: 700, color: 'var(--color-deep-teal)', marginBottom: '0.5rem' }}>
            Pre-Restart Safety Verification:
          </div>
          <ul style={{ paddingLeft: '1.25rem', color: 'var(--color-forest-muted)', lineHeight: 1.6 }}>
            <li>No tools, loose cables, or foreign objects near machine spindle.</li>
            <li>Worker is aware of machine reactivation.</li>
            <li>Relay will energize and DC motor will resume rotation immediately.</li>
          </ul>
        </div>

        {/* Notes */}
        <div className="form-group">
          <label className="form-label">Operator Safety Log Note (Optional):</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Cleared workpiece obstruction, worker stepped back"
            value={operatorNotes}
            onChange={(e) => setOperatorNotes(e.target.value)}
          />
        </div>

        {errorMessage && (
          <div style={{ color: 'var(--color-coral)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div style={{ color: 'var(--color-emerald)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            ✓ {successMessage}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleConfirmReset}
            disabled={!canReset || isSubmitting}
            className={`btn ${canReset ? 'btn-primary' : 'btn-danger'}`}
            style={{ minWidth: '160px' }}
          >
            <RotateCcw size={16} />
            <span>{isSubmitting ? 'Resetting...' : 'Confirm Reset & Restart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
