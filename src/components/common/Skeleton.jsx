export function SkeletonCard() {
    return (
        <div className="card">
            <div className="skeleton skeleton-h1" style={{ width: '40%' }} />
            <div className="skeleton skeleton-text" style={{ width: '80%' }} />
            <div className="skeleton skeleton-text" style={{ width: '60%' }} />
            <div className="skeleton skeleton-text" style={{ width: '70%' }} />
        </div>
    );
}

export function SkeletonRow() {
    return (
        <tr>
            {[100, 80, 60, 70, 50].map((w, i) => (
                <td key={i}>
                    <div className="skeleton skeleton-text" style={{ width: `${w}%`, margin: 0 }} />
                </td>
            ))}
        </tr>
    );
}

export function SkeletonStats() {
    return (
        <div className="stats-grid">
            {[1, 2, 3, 4].map(i => (
                <div key={i} className="stat-card">
                    <div className="skeleton" style={{ width: 52, height: 52, borderRadius: 12 }} />
                    <div style={{ flex: 1 }}>
                        <div className="skeleton skeleton-text" style={{ width: '40%', height: 32, marginBottom: 8 }} />
                        <div className="skeleton skeleton-text" style={{ width: '60%' }} />
                    </div>
                </div>
            ))}
        </div>
    );
}
