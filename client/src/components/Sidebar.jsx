import React from 'react';
import {
  LayoutDashboard,
  Radio,
  Sliders,
  Activity,
  Bell,
  BarChart3,
  Settings,
  Info,
  LogOut,
  ShieldCheck,
  Cpu,
  Wifi,
  ChevronRight
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Live Monitoring', icon: Radio, highlight: true },
  { id: 'control', label: 'Machine Control', icon: Sliders },
  { id: 'sensor', label: 'Sensor Monitoring', icon: Activity },
  { id: 'alerts', label: 'Alerts', icon: Bell, badgeKey: 'alerts' },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'settings', label: 'System Settings', icon: Settings },
  { id: 'about', label: 'About Project', icon: Info },
];

export const Sidebar = ({ activePage, setActivePage, isMobileOpen, setIsMobileOpen }) => {
  const { state, alerts, user, logout } = useSafety();

  const unackAlerts = alerts.filter(a => !a.acknowledged).length;

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 54, 56, 0.6)',
            zIndex: 40,
            backdropFilter: 'blur(2px)'
          }}
        />
      )}

      <aside
        style={{
          width: '280px',
          backgroundColor: 'var(--color-deep-teal)',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          boxShadow: '4px 0 20px rgba(15, 54, 56, 0.25)',
          transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        className={isMobileOpen ? 'sidebar-mobile-open' : 'sidebar-normal'}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '1.5rem 1.25rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.875rem'
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: 'var(--color-turquoise)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(22, 140, 140, 0.4)',
              flexShrink: 0
            }}
          >
            <ShieldCheck size={26} color="#ffffff" strokeWidth={2.3} />
          </div>
          <div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              DynamicZone<span style={{ color: '#5eead4' }}>-Twin</span>
            </div>
            <div style={{ fontSize: '0.725rem', color: '#a7f3d0', opacity: 0.85, fontWeight: 500 }}>
              Edge IoT Safety System
            </div>
          </div>
        </div>

        {/* Real-time Hardware Quick Status Pill */}
        <div style={{ padding: '0.875rem 1.25rem 0.5rem 1.25rem' }}>
          <div
            style={{
              padding: '0.625rem 0.875rem',
              borderRadius: '10px',
              backgroundColor: 'rgba(0, 0, 0, 0.22)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.75rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className={`status-dot ${state.zone.toLowerCase()}`} />
              <span style={{ fontWeight: 600 }}>
                {state.zone === 'RESTRICTED' ? 'HAZARD INTERLOCK' : state.zone === 'WARNING' ? 'WARNING ACTIVE' : 'SAFE PERIMETER'}
              </span>
            </div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                color: state.zone === 'RESTRICTED' ? 'var(--color-coral)' : state.zone === 'WARNING' ? 'var(--color-amber)' : 'var(--color-emerald)'
              }}
            >
              {state.distance} cm
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav
          style={{
            flex: 1,
            padding: '0.75rem 0.875rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem'
          }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  if (setIsMobileOpen) setIsMobileOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#ffffff' : '#d1fae5',
                  backgroundColor: isActive ? 'var(--color-turquoise)' : 'transparent',
                  boxShadow: isActive ? '0 4px 12px rgba(22, 140, 140, 0.35)' : 'none',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Icon size={19} style={{ marginRight: '0.875rem', flexShrink: 0, opacity: isActive ? 1 : 0.85 }} />
                <span style={{ flex: 1 }}>{item.label}</span>

                {item.badgeKey === 'alerts' && unackAlerts > 0 && (
                  <span
                    style={{
                      backgroundColor: 'var(--color-coral)',
                      color: '#ffffff',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      borderRadius: '9999px',
                      padding: '0.125rem 0.5rem',
                      marginLeft: '0.5rem'
                    }}
                  >
                    {unackAlerts}
                  </span>
                )}

                {item.highlight && !isActive && (
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-amber)',
                      boxShadow: '0 0 8px var(--color-amber)'
                    }}
                  />
                )}

                {isActive && <ChevronRight size={16} opacity={0.8} />}
              </button>
            );
          })}
        </nav>

        {/* Footer Hardware & User Area */}
        <div
          style={{
            padding: '1rem 1.25rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: '#a7f3d0' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Cpu size={14} /> ESP32 Edge:
            </span>
            <span style={{ fontWeight: 600, color: state.esp32Connected ? '#5eead4' : '#fcd34d' }}>
              {state.esp32Connected ? 'HARDWARE PAIRED' : 'DEMO TWIN'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-muted-purple)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                {user?.name ? user.name[0].toUpperCase() : 'O'}
              </div>
              <div>
                <div style={{ fontSize: '0.825rem', fontWeight: 600, color: '#ffffff', lineHeight: 1.2 }}>
                  {user?.name || 'Plant Operator'}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#99f6e4' }}>
                  {user?.role || 'Safety Officer'}
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#f87171',
                cursor: 'pointer',
                padding: '0.375rem',
                borderRadius: '6px'
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
