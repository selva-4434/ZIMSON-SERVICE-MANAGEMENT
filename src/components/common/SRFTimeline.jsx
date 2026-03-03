import './SRFTimeline.css';

const STATUS_CONFIG = {
    'Received': {
        color: '#2563eb',
        bg: '#dbeafe',
        icon: '📥',
        label: 'Received',
    },
    'Under Analysis': {
        color: '#d97706',
        bg: '#fef3c7',
        icon: '🔍',
        label: 'Under Analysis',
    },
    'Estimate Sent': {
        color: '#7c3aed',
        bg: '#ede9fe',
        icon: '📋',
        label: 'Estimate Sent',
    },
    'Repair in Progress': {
        color: '#0891b2',
        bg: '#e0f2fe',
        icon: '🔧',
        label: 'Repair in Progress',
    },
    'Quality Check': {
        color: '#059669',
        bg: '#d1fae5',
        icon: '✅',
        label: 'Quality Check',
    },
    'Completed': {
        color: '#16a34a',
        bg: '#dcfce7',
        icon: '🎉',
        label: 'Completed',
    },
    'Closed': {
        color: '#6b7280',
        bg: '#f3f4f6',
        icon: '🔒',
        label: 'Closed',
    },
    'Pending Approval': {
        color: '#c2410c',
        bg: '#ffedd5',
        icon: '⏳',
        label: 'Pending Approval',
    },
    'Transferred': {
        color: '#0369a1',
        bg: '#e0f2fe',
        icon: '🔄',
        label: 'Transferred',
    },
    'default': {
        color: '#6b7280',
        bg: '#f3f4f6',
        icon: '📌',
        label: 'Update',
    },
};

function getConfig(status) {
    return STATUS_CONFIG[status] || STATUS_CONFIG['default'];
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
        return dateStr;
    }
}

export default function SRFTimeline({ timeline = [], srNumber, currentStatus }) {
    if (!timeline || timeline.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                No timeline events recorded.
            </div>
        );
    }

    return (
        <div className="srf-timeline">
            {srNumber && (
                <div className="srf-timeline-header">
                    <span className="srf-timeline-sr">{srNumber}</span>
                    {currentStatus && (
                        <span className="srf-timeline-current" style={{
                            background: getConfig(currentStatus).bg,
                            color: getConfig(currentStatus).color,
                        }}>
                            {getConfig(currentStatus).icon} {currentStatus}
                        </span>
                    )}
                </div>
            )}

            <div className="srf-timeline-track">
                {timeline.map((event, idx) => {
                    const cfg = getConfig(event.status);
                    const isLast = idx === timeline.length - 1;
                    return (
                        <div key={idx} className={`srf-timeline-item ${isLast ? 'srf-timeline-item--last' : ''}`}>
                            {/* Connector line */}
                            {!isLast && (
                                <div className="srf-timeline-line" />
                            )}

                            {/* Icon bubble */}
                            <div className="srf-timeline-bubble" style={{ background: cfg.bg, border: `2px solid ${cfg.color}` }}>
                                <span style={{ fontSize: '1rem' }}>{cfg.icon}</span>
                            </div>

                            {/* Content */}
                            <div className="srf-timeline-content">
                                <div className="srf-timeline-status" style={{ color: cfg.color }}>
                                    {event.status}
                                </div>
                                <div className="srf-timeline-meta">
                                    <span className="srf-timeline-date">🗓 {formatDate(event.date)}</span>
                                    {event.by && <span className="srf-timeline-actor">👤 {event.by}</span>}
                                </div>
                                {event.note && (
                                    <div className="srf-timeline-note">{event.note}</div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
