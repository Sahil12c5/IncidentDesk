import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  deleteIncident,
  getIncidentById,
  updateIncident,
} from '../services/incidentService';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import IncidentForm from '../components/IncidentForm';
import CommentSection from '../components/CommentSection';

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadIncident = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getIncidentById(id);
      setIncident(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load incident');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIncident();
  }, [loadIncident]);

  const handleUpdate = async (payload) => {
    const res = await updateIncident(id, payload);
    setIncident(res.data);
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this incident permanently?')) return;
    setDeleting(true);
    try {
      await deleteIncident(id);
      navigate('/incidents');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete incident');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <p className="muted">Loading incident details...</p>
      </div>
    );
  }

  if (error && !incident) {
    return (
      <div className="card">
        <div className="alert alert-error">{error}</div>
        <Link to="/incidents" className="btn btn-secondary">
          Back to Incidents
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/incidents" className="muted">
          &larr; Back to Incidents
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {editing ? (
          <>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.15rem' }}>Edit Incident</h2>
            <IncidentForm
              initialValues={incident}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(false)}
              submitLabel="Save Changes"
            />
          </>
        ) : (
          <>
            <div className="detail-header">
              <div>
                <div className="incident-badges" style={{ marginBottom: '0.5rem' }}>
                  <SeverityBadge severity={incident.severity} />
                  <StatusBadge status={incident.status} />
                </div>
                <h1 style={{ fontSize: '1.4rem' }}>{incident.title}</h1>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditing(true)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>

            <div className="detail-meta">
              <span>
                <strong>Service:</strong> {incident.service}
              </span>
              <span>
                <strong>Assignee:</strong> {incident.assignee || 'Unassigned'}
              </span>
              <span>
                <strong>Reported by:</strong> {incident.createdBy?.name || 'Unknown'}
              </span>
              <span>
                <strong>Created:</strong> {new Date(incident.createdAt).toLocaleString()}
              </span>
            </div>

            <div className="detail-description">
              <h3>Description</h3>
              <p>{incident.description}</p>
            </div>
          </>
        )}
      </div>

      {incident && <CommentSection incidentId={id} />}
    </div>
  );
}
