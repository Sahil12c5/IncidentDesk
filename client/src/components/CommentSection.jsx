import { useCallback, useEffect, useState } from 'react';
import { addComment, getComments } from '../services/commentService';

export default function CommentSection({ incidentId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [body, setBody] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getComments(incidentId);
      setComments(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');
    setError('');

    const trimmed = body.trim();
    if (!trimmed) {
      setFieldError('Please enter a comment');
      return;
    }
    if (trimmed.length > 1000) {
      setFieldError('Comment cannot exceed 1000 characters');
      return;
    }

    setSubmitting(true);
    try {
      const res = await addComment(incidentId, trimmed);
      setComments((prev) => [...prev, res.data]);
      setBody('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ marginTop: '1.25rem' }}>
      <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
        Comments ({comments.length})
      </h2>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="muted" style={{ marginBottom: '1rem' }}>
          No comments yet. Add an investigation update below.
        </p>
      ) : (
        <div className="comment-list">
          {comments.map((c) => (
            <div key={c._id} className="comment-item">
              <div className="comment-header">
                <strong>{c.author?.name || 'Unknown'}</strong>
                <span className="muted">
                  {new Date(c.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="comment-body">{c.body}</p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="comment-form" noValidate>
        <div className="form-group">
          <label htmlFor="comment-body">Add a comment</label>
          <textarea
            id="comment-body"
            rows={3}
            className="textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share triage notes, root cause findings, or next steps..."
          />
          {fieldError && <p className="error-text">{fieldError}</p>}
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>
    </div>
  );
}
