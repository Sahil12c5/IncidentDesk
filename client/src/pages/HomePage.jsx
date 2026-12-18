import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="card hero-card">
        <span className="badge badge-open" style={{ marginBottom: '0.75rem' }}>
          DevOps Incident Tracker
        </span>
        <h1 className="hero-title">
          Track, triage, and resolve service incidents without the chaos.
        </h1>
        <p className="muted hero-subtitle">
          IncidentDesk gives engineering teams one place to log production issues,
          prioritize by severity, collaborate on root-cause threads, and monitor
          resolution progress.
        </p>

        <div className="hero-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-primary">
                Open Dashboard
              </Link>
              <Link to="/incidents" className="btn btn-secondary">
                View Incidents
              </Link>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="feature-grid">
        <div className="card">
          <h2 className="section-title">Severity &amp; Status Triage</h2>
          <p className="muted">
            Categorize incidents from Low to Critical and track progress across
            Open, In Progress, and Resolved states.
          </p>
        </div>
        <div className="card">
          <h2 className="section-title">Fast Search &amp; Filtering</h2>
          <p className="muted">
            Filter by status or severity, search across titles, services, and
            assignees, and browse paginated queues.
          </p>
        </div>
        <div className="card">
          <h2 className="section-title">Incident Comment Threads</h2>
          <p className="muted">
            Keep investigation updates, mitigation steps, and handoff notes
            organized chronologically on every incident.
          </p>
        </div>
      </section>
    </div>
  );
}
