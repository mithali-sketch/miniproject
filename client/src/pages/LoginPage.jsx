import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  Cpu,
  Radio,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const LoginPage = () => {
  const { login } = useSafety();
  const [username, setUsername] = useState('operator_admin');
  const [password, setPassword] = useState('safe2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please provide both username and password.');
      return;
    }

    setIsLoading(true);
    setError('');

    // Prototype / Demo authentication logic
    setTimeout(() => {
      setIsLoading(false);
      login({
        username: username,
        name: username === 'safety_officer' ? 'Sarah Jenkins' : 'Mithali S.',
        role: username === 'safety_officer' ? 'Lead Safety Inspector' : 'Industrial IoT Engineer',
        badgeId: 'DZT-7742',
        loginTime: new Date().toISOString()
      });
    }, 400);
  };

  const handleDemoQuickSelect = (roleName, userVal) => {
    setUsername(userVal);
    setPassword('safe2026');
    setError('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-soft-sage)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(22, 140, 140, 0.08) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(22, 78, 80, 0.08) 0%, transparent 40%)'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1020px',
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          border: '1px solid var(--color-warm-cream-border)'
        }}
        className="login-container-grid"
      >
        {/* Left Side: Industrial Technology Branding & Diagram Illustration */}
        <div
          style={{
            backgroundColor: 'var(--color-deep-teal)',
            color: '#ffffff',
            padding: '3rem 2.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Subtle Decorative Geometry */}
          <div
            style={{
              position: 'absolute',
              top: '-60px',
              right: '-60px',
              width: '240px',
              height: '240px',
              borderRadius: '50%',
              border: '2px dashed rgba(22, 140, 140, 0.3)',
              pointerEvents: 'none'
            }}
          />

          <div>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.5rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--color-turquoise)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(22, 140, 140, 0.5)'
                }}
              >
                <ShieldCheck size={28} color="#ffffff" strokeWidth={2.4} />
              </div>
              <div>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  DynamicZone<span style={{ color: '#5eead4' }}>-Twin</span>
                </h1>
                <p style={{ fontSize: '0.75rem', color: '#a7f3d0', fontWeight: 600 }}>
                  Edge-Intelligent IoT Worker Safety System
                </p>
              </div>
            </div>

            {/* Project Title & Subtitle */}
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.4, color: '#f0fdfa', marginBottom: '1rem' }}>
              Adaptive Warning Zones & Automated Machine Interlock
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#ccfbf1', lineHeight: 1.6, marginBottom: '2rem' }}>
              Next-generation cyber-physical safety monitoring system utilizing ESP32 edge processing and HC-SR04 ultrasonic echolocation to prevent machinery-related industrial accidents.
            </p>

            {/* Safety Zones Legend Widget */}
            <div
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.25)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#a7f3d0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Three-Tier Safety Architecture:
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.825rem' }}>
                <span className="status-dot safe" />
                <span style={{ fontWeight: 600, color: '#ecfdf5' }}>NORMAL ZONE (&gt; 50 cm):</span>
                <span style={{ color: '#a7f3d0', fontSize: '0.75rem' }}>Safe machine operation</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.825rem' }}>
                <span className="status-dot warning" />
                <span style={{ fontWeight: 600, color: '#fef3c7' }}>WARNING ZONE (30 - 50 cm):</span>
                <span style={{ color: '#fde68a', fontSize: '0.75rem' }}>Buzzer & audio alert</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.825rem' }}>
                <span className="status-dot restricted" />
                <span style={{ fontWeight: 600, color: '#ffe4e6' }}>RESTRICTED ZONE (&lt; 30 cm):</span>
                <span style={{ color: '#fecdd3', fontSize: '0.75rem' }}>Emergency interlock trip</span>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div style={{ fontSize: '0.75rem', color: '#99f6e4', opacity: 0.85, marginTop: '2rem' }}>
            ESP32 DevKit V1 • HC-SR04 Ultrasonic • Relay Interlock • Fail-Safe Design
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div style={{ padding: '3rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', backgroundColor: 'var(--color-warm-cream-card)' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-deep-teal)', marginBottom: '0.375rem' }}>
              Portal Sign In
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-forest-muted)' }}>
              Enter your credentials to access the safety monitoring twin.
            </p>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: 'var(--color-coral-bg)',
                border: '1px solid var(--color-coral-border)',
                color: 'var(--color-coral)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.825rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1.25rem'
              }}
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username / Operator ID</label>
              <div style={{ position: 'relative' }}>
                <User
                  size={18}
                  color="var(--color-forest-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. operator_admin"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={18}
                  color="var(--color-forest-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-forest-muted)'
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-forest-text)' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: 'var(--color-turquoise)' }}
                />
                <span>Remember this terminal</span>
              </label>

              <span style={{ color: 'var(--color-turquoise)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                Forgot key?
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem' }}
            >
              <span>{isLoading ? 'Authenticating...' : 'Access Safety System'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Prototype / Demo Login Credentials Notice */}
          <div
            style={{
              marginTop: '1.75rem',
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-soft-sage)',
              border: '1px solid var(--color-warm-cream-border)'
            }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-deep-teal)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <CheckCircle2 size={14} color="var(--color-turquoise)" />
              <span>PROTOTYPE DEMO ACCESS (Click to Load)</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleDemoQuickSelect('Operator', 'operator_admin')}
                className="btn btn-secondary"
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', backgroundColor: '#ffffff' }}
              >
                Lead Engineer
              </button>
              <button
                type="button"
                onClick={() => handleDemoQuickSelect('Safety Officer', 'safety_officer')}
                className="btn btn-secondary"
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', backgroundColor: '#ffffff' }}
              >
                Safety Officer
              </button>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-forest-muted)', marginTop: '0.5rem' }}>
              *Prototype demonstration credentials. Production deployment uses hardware cryptographic tokens.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
