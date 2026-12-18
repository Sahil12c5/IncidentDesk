import { useState } from 'react';
import { SEVERITIES, STATUSES } from '../services/incidentService';

export default function IncidentForm({
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = 'Create Incident',
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    service: initialValues.service || '',
    severity: initialValues.severity || 'Medium',
    status: initialValues.status || 'Open',
    assignee: initialValues.assignee || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }
    if (!form.service.trim()) {
      errors.service = 'Service name is required';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        service: form.service.trim(),
        severity: form.severity,
        status: form.status,
        assignee: form.assignee.trim() || 'Unassigned',
      });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save incident');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && <div className="alert alert-error">{serverError}</div>}

      <div className="form-group">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          className="input"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Payment gateway returning 502"
        />
        {fieldErrors.title && <p className="error-text">{fieldErrors.title}</p>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="service">Service</label>
          <input
            id="service"
            className="input"
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
            placeholder="e.g. checkout-api"
          />
          {fieldErrors.service && <p className="error-text">{fieldErrors.service}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="assignee">Assignee</label>
          <input
            id="assignee"
            className="input"
            value={form.assignee}
            onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            placeholder="e.g. On-call SRE (optional)"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="severity">Severity</label>
          <select
            id="severity"
            className="select"
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
          >
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            className="select"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows={4}
          className="textarea"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe impact, symptoms, and reproduction steps..."
        />
        {fieldErrors.description && <p className="error-text">{fieldErrors.description}</p>}
      </div>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
