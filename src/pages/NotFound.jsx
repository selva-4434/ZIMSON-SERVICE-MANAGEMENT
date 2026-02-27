import { useNavigate } from 'react-router-dom';

export default function NotFound() {
    const navigate = useNavigate();
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', flexDirection: 'column', textAlign: 'center', padding: 24 }}>
            <div style={{ fontSize: '6rem', lineHeight: 1, fontWeight: 900, color: 'var(--primary)', opacity: 0.15, marginBottom: -20 }}>404</div>
            <div style={{ fontSize: '4rem', marginBottom: 12 }}>⌚</div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>Page not found</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>This page seems to have stopped ticking.</p>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </div>
    );
}
