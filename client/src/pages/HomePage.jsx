import useAuth from '../hooks/useAuth';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h1 style={{ marginBottom: '0.5rem' }}>Welcome, {user?.name}</h1>
      <p className="muted">
        You are authenticated as <strong>{user?.email}</strong>. Next up: Incidents CRUD &amp; filtering in Stage 3.
      </p>
    </div>
  );
}
