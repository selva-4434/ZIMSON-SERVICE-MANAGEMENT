import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { mockSRs, mockTechnicians, mockSpares, getDashboardStats, REGIONS } from '../services/mockData';
import StatusBadge from '../components/common/StatusBadge';
import { SkeletonStats } from '../components/common/Skeleton';
import {
    RiFileList3Line, RiHistoryLine, RiSettings4Line, RiCheckboxCircleLine,
    RiAddLine, RiArrowRightLine, RiMapPinLine, RiAwardLine,
    RiMoneyDollarCircleLine, RiAlertLine, RiUser3Line, RiReceiptLine,
} from 'react-icons/ri';
import { format } from 'date-fns';

// Role-specific stat card configs
const ROLE_STATS = {
    admin: [
        { key: 'total', label: 'Total SRs', icon: RiFileList3Line, color: '#1A3C6E', bg: '#eef2fa' },
        { key: 'pending', label: 'Pending Approval', icon: RiHistoryLine, color: '#d97706', bg: '#fffbeb' },
        { key: 'inProgress', label: 'In Progress', icon: RiSettings4Line, color: '#7c3aed', bg: '#f5f3ff' },
        { key: 'completed', label: 'Completed', icon: RiCheckboxCircleLine, color: '#16a34a', bg: '#f0fdf4' },
        { key: 'lowStockSpares', label: 'Low Stock Spares', icon: RiAlertLine, color: '#dc2626', bg: '#fef2f2' },
        { key: 'techUtilisation', label: 'Tech Utilisation %', icon: RiUser3Line, color: '#0891b2', bg: '#ecfeff' },
    ],
    technician: [
        { key: 'inProgress', label: 'My Active Jobs', icon: RiSettings4Line, color: '#7c3aed', bg: '#f5f3ff' },
        { key: 'completed', label: 'Completed Today', icon: RiCheckboxCircleLine, color: '#16a34a', bg: '#f0fdf4' },
        { key: 'total', label: 'Total Assigned', icon: RiFileList3Line, color: '#1A3C6E', bg: '#eef2fa' },
        { key: 'pending', label: 'Pending Parts', icon: RiHistoryLine, color: '#d97706', bg: '#fffbeb' },
    ],
    accounts: [
        { key: 'revenue', label: 'Revenue Collected (₹)', icon: RiMoneyDollarCircleLine, color: '#16a34a', bg: '#f0fdf4' },
        { key: 'pendingPayment', label: 'Pending Payments (₹)', icon: RiAlertLine, color: '#d97706', bg: '#fffbeb' },
        { key: 'completed', label: 'Invoices Raised', icon: RiReceiptLine, color: '#1A3C6E', bg: '#eef2fa' },
        { key: 'total', label: 'Total SRs', icon: RiFileList3Line, color: '#0891b2', bg: '#ecfeff' },
    ],
    receptionist: [
        { key: 'total', label: "Today's SRs", icon: RiFileList3Line, color: '#1A3C6E', bg: '#eef2fa' },
        { key: 'pending', label: 'Awaiting Approval', icon: RiHistoryLine, color: '#d97706', bg: '#fffbeb' },
        { key: 'inProgress', label: 'In Progress', icon: RiSettings4Line, color: '#7c3aed', bg: '#f5f3ff' },
        { key: 'completed', label: 'Completed', icon: RiCheckboxCircleLine, color: '#16a34a', bg: '#f0fdf4' },
    ],
};
ROLE_STATS['store'] = ROLE_STATS['receptionist'];
ROLE_STATS['ho'] = ROLE_STATS['admin'];
ROLE_STATS['captain'] = ROLE_STATS['admin'];

// Role-specific quick actions
const ROLE_ACTIONS = {
    admin: [
        { label: 'New Service Request', icon: RiAddLine, path: '/srf/new', color: 'btn-primary' },
        { label: 'Quick Bill', icon: RiReceiptLine, path: '/quick-bill', color: 'btn-secondary' },
        { label: 'Estimate & Approval', icon: RiCheckboxCircleLine, path: '/estimate', color: 'btn-secondary' },
        { label: 'Spare Inward', icon: RiAwardLine, path: '/inventory/inward', color: 'btn-secondary' },
        { label: 'Reports', icon: RiFileList3Line, path: '/reports', color: 'btn-secondary' },
    ],
    technician: [
        { label: 'My Work Panel', icon: RiSettings4Line, path: '/technician', color: 'btn-primary' },
        { label: 'Service Requests', icon: RiFileList3Line, path: '/srf', color: 'btn-secondary' },
    ],
    accounts: [
        { label: 'Daybook', icon: RiMoneyDollarCircleLine, path: '/accounts', color: 'btn-primary' },
        { label: 'Invoicing', icon: RiReceiptLine, path: '/invoice', color: 'btn-secondary' },
        { label: 'Reports', icon: RiFileList3Line, path: '/reports', color: 'btn-secondary' },
    ],
    receptionist: [
        { label: 'New Service Request', icon: RiAddLine, path: '/srf/new', color: 'btn-primary' },
        { label: 'Quick Bill', icon: RiReceiptLine, path: '/quick-bill', color: 'btn-secondary' },
        { label: 'Customers', icon: RiUser3Line, path: '/customers', color: 'btn-secondary' },
    ],
};
ROLE_ACTIONS['store'] = ROLE_ACTIONS['admin'];
ROLE_ACTIONS['ho'] = ROLE_ACTIONS['admin'];
ROLE_ACTIONS['captain'] = ROLE_ACTIONS['admin'];

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [region, setRegion] = useState('all');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [recentSRs, setRecentSRs] = useState([]);

    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            setStats(getDashboardStats(region));
            const filtered = region === 'all' ? mockSRs : mockSRs.filter(s => s.region === region);
            // Technician only sees own jobs
            const visibleSRs = user?.role === 'technician'
                ? filtered.filter(s => s.assignedTech)
                : filtered;
            setRecentSRs(visibleSRs.slice(0, 6));
            setLoading(false);
        }, 500);
    }, [region, user?.role]);

    const roleStats = ROLE_STATS[user?.role] || ROLE_STATS.admin;
    const roleActions = ROLE_ACTIONS[user?.role] || ROLE_ACTIONS.admin;

    const formatStatValue = (key, val) => {
        if (key === 'revenue' || key === 'pendingPayment') return `₹${(val || 0).toLocaleString('en-IN')}`;
        if (key === 'techUtilisation') return `${val || 0}%`;
        return val ?? 0;
    };

    // Low stock alert banner for admin roles
    const lowStockSpares = mockSpares.filter(s => s.stock <= s.minStock);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Welcome back, {user?.name} 👋 — {format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
                </div>
                <div className="page-actions">
                    {['admin', 'store', 'ho', 'captain'].includes(user?.role) && (
                        <div className="filter-bar" style={{ margin: 0 }}>
                            <RiMapPinLine style={{ color: 'var(--text-secondary)' }} />
                            <select className="form-select" value={region} onChange={e => setRegion(e.target.value)}>
                                <option value="all">All Regions</option>
                                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    )}
                    {['admin', 'store', 'receptionist'].includes(user?.role) && (
                        <button className="btn btn-primary" onClick={() => navigate('/srf/new')}>
                            <RiAddLine /> New SRF
                        </button>
                    )}
                </div>
            </div>

            {/* Low Stock Alert */}
            {['admin', 'ho', 'captain'].includes(user?.role) && lowStockSpares.length > 0 && (
                <div className="alert alert-warning" style={{ marginBottom: 20 }}>
                    <RiAlertLine style={{ fontSize: '1.1rem' }} />
                    <span><strong>{lowStockSpares.length} spare(s)</strong> are below minimum stock: {lowStockSpares.map(s => s.name).join(', ')}</span>
                    <button className="btn btn-sm btn-outline" style={{ marginLeft: 'auto' }} onClick={() => navigate('/inventory/spares')}>View Inventory</button>
                </div>
            )}

            {/* Stat Cards */}
            {loading ? <SkeletonStats /> : (
                <div className="stats-grid" style={{ gridTemplateColumns: `repeat(${roleStats.length > 4 ? 3 : 4}, 1fr)` }}>
                    {roleStats.map(({ key, label, icon: Icon, color, bg }) => (
                        <div className="stat-card" key={key}>
                            <div className="stat-icon" style={{ background: bg, color }}>
                                <Icon />
                            </div>
                            <div>
                                <div className="stat-value">{formatStatValue(key, stats[key])}</div>
                                <div className="stat-label">{label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, marginTop: 4 }}>
                {/* Recent SRs */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="card-header" style={{ padding: '18px 22px 0', marginBottom: 0 }}>
                        <div>
                            <div className="card-title">{user?.role === 'technician' ? 'My Assigned Jobs' : 'Recent Service Requests'}</div>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/srf')}>
                            View All <RiArrowRightLine />
                        </button>
                    </div>
                    <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>SR #</th>
                                    <th>Customer</th>
                                    <th>Watch</th>
                                    <th>Region</th>
                                    <th>Status</th>
                                    {['admin', 'accounts', 'ho'].includes(user?.role) && <th>Amount</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {recentSRs.map(sr => (
                                    <tr key={sr.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/srf')}>
                                        <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{sr.srNumber}</span></td>
                                        <td>
                                            <div style={{ fontWeight: 600, fontSize: '0.83rem' }}>{sr.customer?.name}</div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.74rem' }}>{sr.customer?.type}</div>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600, fontSize: '0.83rem' }}>{sr.brand}</div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.74rem' }}>{sr.model}</div>
                                        </td>
                                        <td><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{sr.region}</span></td>
                                        <td><StatusBadge status={sr.status} size="sm" /></td>
                                        {['admin', 'accounts', 'ho'].includes(user?.role) && (
                                            <td style={{ fontWeight: 600, fontSize: '0.83rem' }}>₹{sr.estimateAmount?.toLocaleString('en-IN')}</td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Actions + Status Dist */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 14 }}>Quick Actions</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {roleActions.map(({ label, icon: Icon, path, color }) => (
                                <button key={path} className={`btn ${color} w-full`} style={{ justifyContent: 'flex-start' }} onClick={() => navigate(path)}>
                                    <Icon /> {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 14 }}>Status Overview</div>
                        {[
                            { label: 'New', count: recentSRs.filter(s => s.status === 'New').length, color: '#0284c7' },
                            { label: 'Pending Approval', count: recentSRs.filter(s => s.status === 'Pending Approval').length, color: '#d97706' },
                            { label: 'In Progress', count: recentSRs.filter(s => s.status === 'In Progress').length, color: '#7c3aed' },
                            { label: 'Completed/Closed', count: recentSRs.filter(s => ['Completed', 'Closed'].includes(s.status)).length, color: '#16a34a' },
                        ].map(({ label, count, color }) => {
                            const total = recentSRs.length || 1;
                            return (
                                <div key={label} style={{ marginBottom: 10 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                                        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
                                        <span style={{ fontWeight: 700 }}>{count}</span>
                                    </div>
                                    <div style={{ height: 6, borderRadius: 4, background: 'var(--border)' }}>
                                        <div style={{ width: `${Math.round((count / total) * 100)}%`, height: '100%', borderRadius: 4, background: color, transition: 'width 0.5s' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
