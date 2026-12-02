import React, { useState, useEffect } from 'react';
import {
  Menu,
  Volume2,
  VolumeX,
  Bell,
  Clock,
  Radio,
  Power,
  Shield,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ExternalLink
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

const PAGE_TITLES = {
  dashboard: 'Main Dashboard & KPI Overview',
  monitoring: 'Live Interactive Safety Perimeter Twin',
  control: 'Machine Interlock & Power Control',
  sensor: 'HC-SR04 & ESP32 Sensor Telemetry',
  alerts: 'Safety Incident & Audit Log',
  analytics: 'Safety Compliance & Trend Analytics',
  settings: 'System Configuration & Safety Thresholds',
  about: 'Project Architecture & ESP32 Specifications'
};

export const TopNavbar = ({ activePage, setIsMobileOpen }) => {
  const { state, alerts, audioAlertEnabled, setAudioAlertEnabled, wsConnected, acknowledgeAlert } = useSafety();
  const [timeStr, setTimeStr] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' UTC');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const unackAlerts = alerts.filter(a => !a.acknowledged);

  const getZoneBadge = () => {
    switch (state.zone) {
      case 'RESTRICTED':
        return (
          <div className="badge badge-restricted" style={{ padding: '0.4rem 0.875rem', fontSize: '0.8rem' }}>
            <AlertOctagon size={16} /> RESTRICTED INTERLOCK
          </div>
        );
      case 'WARNING':
        return (
          <div className="badge badge-warning" style={{ padding: '0.4rem 0.875rem', fontSize: '0.8rem' }}>
            <AlertTriangle size={16} /> WARNING ZONE (APPROACH)
          </div>
        );
      case 'NORMAL':
      default:
        return (
          <div className="badge badge-normal" style={{ padding: '0.4rem 0.875rem', fontSize: '0.8rem' }}>
            <CheckCircle2 size={16} /> NORMAL OPERATING ZONE
          </div>
        );
    }
  };

  return (
    <header
      style={{
        height: '70px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--color-warm-cream-border)',
        padding: '0 1.75rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        boxShadow: '0 2px 8px rgba(22, 78, 80, 0.04)'
      }}
    >
      {/* Left: Mobile Toggle & Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={() => setIsMobileOpen(prev => !prev)}
          className="btn-mobile-menu"
          style={{
            display: 'none',
            background: 'transparent',
            border: 'none',
            color: 'var(--color-deep-teal)',
            cursor: 'pointer',
            padding: '0.375rem'
          }}
        >
          <Menu size={24} />
        </button>

        <div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-deep-teal)', lineHeight: 1.2 }}>
            {PAGE_TITLES[activePage] || 'Safety Dashboard'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-forest-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>DynamicZone-Twin</span>
            <span>•</span>
            <span style={{ color: wsConnected ? 'var(--color-emerald)' : 'var(--color-amber)', fontWeight: 600 }}>
              {wsConnected ? 'Telemetry Connected (10Hz)' : 'Connecting WebSocket...'}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Operational Controls & Status Indicators */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Real-time Clock */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--color-deep-teal)',
            backgroundColor: 'var(--color-soft-sage)',
            padding: '0.375rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-warm-cream-border)'
          }}
        >
          <Clock size={14} color="var(--color-turquoise)" />
          <span>{timeStr}</span>
        </div>

        {/* Current Safety Zone Pill */}
        {getZoneBadge()}

        {/* Machine Status Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontSize: '0.775rem',
            fontWeight: 700,
            padding: '0.4rem 0.75rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: state.machineStatus === 'RUNNING' ? 'rgba(34, 160, 107, 0.12)' : 'rgba(230, 83, 83, 0.12)',
            color: state.machineStatus === 'RUNNING' ? 'var(--color-emerald)' : 'var(--color-coral)',
            border: `1px solid ${state.machineStatus === 'RUNNING' ? 'var(--color-emerald-border)' : 'var(--color-coral-border)'}`
          }}
        >
          <Power size={14} />
          <span>MACHINE: {state.machineStatus}</span>
        </div>

        {/* Buzzer Sound Toggle */}
        <button
          onClick={() => setAudioAlertEnabled(prev => !prev)}
          title={audioAlertEnabled ? 'Audio Alert Buzzer Active (Click to Mute)' : 'Buzzer Muted'}
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            border: '1px solid var(--color-warm-cream-border)',
            backgroundColor: audioAlertEnabled ? (state.buzzerStatus === 'ON' ? 'rgba(242, 169, 59, 0.2)' : 'var(--color-warm-cream)') : '#f1f5f9',
            color: audioAlertEnabled ? (state.buzzerStatus === 'ON' ? '#9c6200' : 'var(--color-deep-teal)') : '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease'
          }}
        >
          {audioAlertEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        {/* Notifications Popover */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(prev => !prev)}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              border: '1px solid var(--color-warm-cream-border)',
              backgroundColor: 'var(--color-warm-cream)',
              color: 'var(--color-deep-teal)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}
          >
            <Bell size={18} />
            {unackAlerts.length > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  backgroundColor: 'var(--color-coral)',
                  color: '#ffffff',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #ffffff'
                }}
              >
                {unackAlerts.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div
              style={{
                position: 'absolute',
                top: '46px',
                right: 0,
                width: '360px',
                backgroundColor: 'var(--color-warm-cream-card)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-warm-cream-border)',
                boxShadow: 'var(--shadow-lg)',
                padding: '1rem',
                zIndex: 60
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-deep-teal)' }}>
                  Active Safety Alerts ({unackAlerts.length})
                </span>
                {unackAlerts.length > 0 && (
                  <button
                    onClick={() => acknowledgeAlert('ALL')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-turquoise)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div style={{ maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {alerts.slice(0, 5).map(alert => (
                  <div
                    key={alert.id}
                    style={{
                      padding: '0.625rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: alert.severity === 'CRITICAL' ? 'rgba(230, 83, 83, 0.08)' : alert.severity === 'WARNING' ? 'rgba(242, 169, 59, 0.08)' : '#ffffff',
                      borderLeft: `3px solid ${alert.severity === 'CRITICAL' ? 'var(--color-coral)' : alert.severity === 'WARNING' ? 'var(--color-amber)' : 'var(--color-emerald)'}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700 }}>
                      <span style={{ color: alert.severity === 'CRITICAL' ? 'var(--color-coral)' : 'var(--color-deep-teal)' }}>
                        {alert.title}
                      </span>
                      <span style={{ color: 'var(--color-forest-muted)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
                      {alert.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
