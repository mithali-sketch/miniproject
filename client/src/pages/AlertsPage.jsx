import React, { useState } from 'react';
import {
  Bell,
  Search,
  Filter,
  Download,
  CheckCircle,
  AlertTriangle,
  AlertOctagon,
  Info,
  Trash2,
  CheckCheck,
  Calendar,
  ShieldAlert
} from 'lucide-react';
import { useSafety } from '../context/SafetyContext';

export const AlertsPage = () => {
  const { alerts, acknowledgeAlert, clearAlerts } = useSafety();
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL'); // ALL | INFO | WARNING | CRITICAL

  // Filtered Alerts
  const filteredAlerts = alerts.filter(alert => {
    const matchesSeverity = severityFilter === 'ALL' || alert.severity.toUpperCase() === severityFilter.toUpperCase();
    const matchesSearch =
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const handleExportCSV = () => {
    window.open('/api/export/csv', '_blank');
  };

  const getSeverityBadge = (severity) => {
    switch (severity.toUpperCase()) {
      case 'CRITICAL':
        return (
          <span className="badge badge-danger">
            <AlertOctagon size={12} /> CRITICAL
          </span>
        );
      case 'WARNING':
        return (
          <span className="badge badge-warning">
            <AlertTriangle size={12} /> WARNING
          </span>
        );
      case 'INFO':
      default:
        return (
          <span className="badge badge-normal">
            <Info size={12} /> INFO
          </span>
        );
    }
  };

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header and Actions */}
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
              <Bell size={20} />
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-deep-teal)', letterSpacing: '-0.02em' }}>
              Safety Alert Management & Event Audit
            </h1>
          </div>
          <p style={{ fontSize: '0.825rem', color: 'var(--color-forest-muted)', marginTop: '0.25rem' }}>
            Comprehensive time-stamped incident logs for safety zone incursions, hardware interlock halts, and operator resets.
          </p>
        </div>

        {/* Global Alert Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => acknowledgeAlert('ALL')}
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.5rem 0.85rem' }}
          >
            <CheckCheck size={16} color="var(--color-turquoise)" />
            <span>Acknowledge All</span>
          </button>

          <button
            onClick={clearAlerts}
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.5rem 0.85rem' }}
          >
            <Trash2 size={16} color="var(--color-forest-muted)" />
            <span>Clear Non-Critical</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="btn btn-primary"
            style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
          >
            <Download size={16} />
            <span>Export Event Log (CSV)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Card */}
      <div
        className="card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap'
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
          <Search size={18} color="var(--color-forest-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search by event title, description, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Severity Filter Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-deep-teal)', marginRight: '0.25rem' }}>
            Filter Severity:
          </span>

          {['ALL', 'CRITICAL', 'WARNING', 'INFO'].map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: 'var(--radius-sm)',
                border: severityFilter === sev ? '2px solid var(--color-turquoise)' : '1px solid var(--color-warm-cream-border)',
                backgroundColor: severityFilter === sev ? 'var(--color-turquoise)' : '#ffffff',
                color: severityFilter === sev ? '#ffffff' : 'var(--color-forest-text)',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-warm-cream-card)', borderBottom: '2px solid var(--color-warm-cream-border)', color: 'var(--color-forest-muted)' }}>
                <th style={{ padding: '1rem 1.25rem', fontWeight: 700 }}>ALERT ID</th>
                <th style={{ padding: '1rem', fontWeight: 700 }}>TIMESTAMP</th>
                <th style={{ padding: '1rem', fontWeight: 700 }}>SEVERITY</th>
                <th style={{ padding: '1rem', fontWeight: 700 }}>ALERT TYPE</th>
                <th style={{ padding: '1rem 1.25rem', fontWeight: 700 }}>DESCRIPTION</th>
                <th style={{ padding: '1rem', fontWeight: 700 }}>STATUS</th>
                <th style={{ padding: '1rem 1.25rem', fontWeight: 700, textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-forest-muted)' }}>
                    No safety alerts matching the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => (
                  <tr
                    key={alert.id}
                    style={{
                      borderBottom: '1px solid var(--color-warm-cream-border)',
                      backgroundColor: alert.severity === 'CRITICAL' ? 'rgba(230, 83, 83, 0.04)' : alert.severity === 'WARNING' ? 'rgba(242, 169, 59, 0.04)' : '#ffffff',
                      transition: 'background-color 0.15s'
                    }}
                  >
                    <td style={{ padding: '1rem 1.25rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-deep-teal)' }}>
                      {alert.id}
                    </td>

                    <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-forest-muted)' }}>
                      {new Date(alert.timestamp).toLocaleString()}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {getSeverityBadge(alert.severity)}
                    </td>

                    <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--color-deep-teal)', fontSize: '0.8rem' }}>
                      {alert.type}
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-deep-teal)' }}>{alert.title}</div>
                      <div style={{ fontSize: '0.785rem', color: 'var(--color-forest-muted)', marginTop: '0.2rem' }}>
                        {alert.description}
                      </div>
                    </td>

                    <td style={{ padding: '1rem' }}>
                      <span className={`badge ${alert.acknowledged ? 'badge-teal' : 'badge-danger'}`} style={{ fontSize: '0.7rem' }}>
                        {alert.acknowledged ? 'ACKNOWLEDGED' : 'NEW UNREAD'}
                      </span>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="btn btn-secondary"
                          style={{ fontSize: '0.725rem', padding: '0.35rem 0.65rem' }}
                        >
                          Mark Read
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
