import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createIncident,
  getIncidents,
  SEVERITIES,
  STATUSES,
} from '../services/incidentService';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import IncidentForm from '../components/IncidentForm';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    severity: '',
    page: 1,
  });
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getIncidents({ ...filters, limit: 8 });
      setIncidents(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load incidents');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput, page: 1 }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters({ search: '', status: '', severity: '', page: 1 });
  };

  const handleCreate = async (payload) => {
    await createIncident(payload);
    setShowCreate(false);
    setFilters((prev) => ({ ...prev, page: 1 }));
    loadIncidents();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Incidents</h1>
          <p className="muted">Track, triage, and resolve active service incidents.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreate((prev) => !prev)}
        >
          {showCreate ? 'Close Form' : '+ New Incident'}
        </button>
      </div>

      {showCreate && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Report New Incident</h2>
          <IncidentForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            submitLabel="Create Incident"
          />
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleSearchSubmit} className="toolbar">
          <input
            type="text"
            className="input toolbar-search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title, service, assignee..."
          />
          <select
            className="select"
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))
            }
          >
            <option value="">All Statuses</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={filters.severity}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, severity: e.target.value, page: 1 }))
            }
          >
            <option value="">All Severities</option>
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {(filters.search || filters.status || filters.severity) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetFilters}
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">
          <p className="muted">Loading incidents...</p>
        </div>
      ) : incidents.length === 0 ? (
        <div className="card empty-state">
          <p style={{ fontWeight: 500, marginBottom: '0.35rem' }}>No incidents found</p>
          <p className="muted">
            Try adjusting your filters or create a new incident to get started.
          </p>
        </div>
      ) : (
        <div className="incident-list">
          {incidents.map((inc) => (
            <Link key={inc._id} to={`/incidents/${inc._id}`} className="card incident-row">
              <div className="incident-row-main">
                <div className="incident-title">{inc.title}</div>
                <div className="muted incident-meta">
                  <span>Service: {inc.service}</span>
                  <span>•</span>
                  <span>Assignee: {inc.assignee || 'Unassigned'}</span>
                  <span>•</span>
                  <span>{new Date(inc.createdAt).toLocaleDateString()}</span>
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

      {!loading && pagination.total > 0 && (
        <div className="pagination">
          <span className="muted">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="pagination-controls">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pagination.page <= 1}
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
              }
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
              }
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
