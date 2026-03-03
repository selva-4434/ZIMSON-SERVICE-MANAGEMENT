import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockSRs, REGIONS } from '../services/mockData';
import SRTable from '../components/tables/SRTable';
import SRFTimeline from '../components/common/SRFTimeline';
import { RiAddLine, RiFilterLine, RiSearchLine, RiTimeLine, RiCloseLine } from 'react-icons/ri';
import StatusBadge from '../components/common/StatusBadge';

const STATUS_OPTS = ['All', 'New', 'Pending Approval', 'In Progress', 'Completed', 'Closed'];

export default function SRList() {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [regionFilter, setRegionFilter] = useState('All');
    const [timelineSR, setTimelineSR] = useState(null);

    const filtered = mockSRs.filter(sr => {
        const matchSearch = !search ||
            sr.srNumber?.toLowerCase().includes(search.toLowerCase()) ||
            sr.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
            sr.brand?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'All' || sr.status === statusFilter;
        const matchRegion = regionFilter === 'All' || sr.region === regionFilter;
        return matchSearch && matchStatus && matchRegion;
    });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Service Requests</h1>
                    <p className="page-subtitle">{filtered.length} of {mockSRs.length} records</p>
                </div>
                <div className="page-actions">
                    <button className="btn btn-primary" onClick={() => navigate('/srf/new')}>
                        <RiAddLine /> New SRF
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="card card-sm" style={{ marginBottom: 20 }}>
                <div className="filter-bar" style={{ margin: 0 }}>
                    <div className="search-input-wrap" style={{ flex: 1, maxWidth: 320 }}>
                        <RiSearchLine className="search-icon" />
                        <input
                            className="form-input"
                            style={{ paddingLeft: 36 }}
                            placeholder="Search SR#, customer, brand…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <RiFilterLine style={{ color: 'var(--text-secondary)' }} />
                    <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                        {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <select className="form-select" value={regionFilter} onChange={e => setRegionFilter(e.target.value)}>
                        <option value="All">All Regions</option>
                        {REGIONS.map(r => <option key={r}>{r}</option>)}
                    </select>
                    {(statusFilter !== 'All' || regionFilter !== 'All' || search) && (
                        <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatusFilter('All'); setRegionFilter('All'); }}>Clear</button>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: timelineSR ? '1fr 380px' : '1fr', gap: 20, transition: 'grid-template-columns 0.25s' }}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <SRTable srs={filtered} onView={sr => setTimelineSR(sr === timelineSR ? null : sr)} />
                </div>

                {/* Timeline Panel */}
                {timelineSR && (
                    <div className="card" style={{ padding: 0, overflow: 'hidden', alignSelf: 'start', position: 'sticky', top: 20 }}>
                        {/* Panel Header */}
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '14px 18px', borderBottom: '1px solid var(--border)',
                            background: 'linear-gradient(135deg, var(--primary) 0%, #1e4d9e 100%)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <RiTimeLine style={{ color: '#fff', fontSize: '1.1rem' }} />
                                <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>SR Timeline</span>
                            </div>
                            <button
                                onClick={() => setTimelineSR(null)}
                                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center' }}
                            >
                                <RiCloseLine />
                            </button>
                        </div>

                        {/* SR Info Strip */}
                        <div style={{ padding: '12px 18px', background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--primary)' }}>{timelineSR.srNumber}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                                        {timelineSR.customer?.name} • {timelineSR.brand} {timelineSR.model}
                                    </div>
                                </div>
                                <StatusBadge status={timelineSR.status} size="sm" />
                            </div>
                        </div>

                        {/* Timeline */}
                        <div style={{ padding: '20px 18px', maxHeight: 500, overflowY: 'auto' }}>
                            <SRFTimeline
                                timeline={timelineSR.timeline}
                                srNumber={timelineSR.srNumber}
                                currentStatus={timelineSR.status}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
