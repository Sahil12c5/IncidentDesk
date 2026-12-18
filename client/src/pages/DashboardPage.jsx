import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getIncidentStats,
  SEVERITIES,
  STATUSES,
} from '../services/incidentService';
import { SeverityBadge, StatusBadge } from '../components/Badges';

const SEVERITY_BAR_COLORS = {
  Low: '#64748b',
  Medium: '#d97706',
  High: '#ea580c',
  Critical: '#dc2626',
};

const STATUS_BAR_COLORS = {
  Open: '#2563eb',
  'In Progress': '#7c3aed',
  Resolved: '#16a34a',
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getIncidentStats()
      .then((res) => {
        if (active) setStats(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load dashboard stats');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="card">
        <p className="muted">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const total = stats?.total || 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Live overview of incident volume, status, and severity.</p>
        </div>
        <Link to="/incidents" className="btn btn-primary">
          View All Incidents
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="muted">Total Incidents</span>
          <strong className="stat-value">{total}</strong>
        </div>
        <div className="card stat-card">
          <span className="muted">Open</span>
          <strong className="stat-value" style={{ color: STATUS_BAR_COLORS.Open }}>
            {stats.byStatus.Open}
          </strong>
        </div>
        <div className="card stat-card">
          <span className="muted">In Progress</span>
          <strong
            className="stat-value"
            style={{ color: STATUS_BAR_COLORS['In Progress'] }}
          >
            {stats.byStatus['In Progress']}
          </strong>
        </div>
        <div className="card stat-card">
          <span className="muted">Resolved</span>
          <strong className="stat-value" style={{ color: STATUS_BAR_COLORS.Resolved }}>
            {stats.byStatus.Resolved}
          </strong>
        </div>
      </div>

      <div className="dashboard-split">
        <div className="card">
          <h2 className="section-title">By Status</h2>
          <div className="breakdown-list">
            {STATUSES.map((status) => {
              const count = stats.byStatus[status] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={status} className="breakdown-item">
                  <div className="breakdown-label">
                    <span>{status}</span>
                    <span className="muted">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: STATUS_BAR_COLORS[status],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">By Severity</h2>
          <div className="breakdown-list">
            {SEVERITIES.map((severity) => {
              const count = stats.bySeverity[severity] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={severity} className="breakdown-item">
                  <div className="breakdown-label">
                    <span>{severity}</span>
                    <span className="muted">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: SEVERITY_BAR_COLORS[severity],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.25rem' }}>
        <h2 className="section-title">Recent Incidents</h2>
        {stats.recent.length === 0 ? (
          <p className="muted">
            No incidents reported yet. Head to{' '}
            <Link to="/incidents">Incidents</Link> to create one.
          </p>
        ) : (
          <div className="incident-list">
            {stats.recent.map((inc) => (
              <Link key={inc._id} to={`/incidents/${inc._id}`} className="recent-row">
                <div>
                  <div style={{ fontWeight: 600 }}>{inc.title}</div>
                  <div className="muted" style={{ fontSize: '0.85rem' }}>
                    {inc.service} • {inc.assignee || 'Unassigned'}
                  </div>
                </div>
                <div className="incident-badges">
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
