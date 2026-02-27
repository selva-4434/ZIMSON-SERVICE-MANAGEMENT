import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockSRs, REGIONS } from '../services/mockData';
import SRTable from '../components/tables/SRTable';
import { RiAddLine, RiFilterLine, RiSearchLine } from 'react-icons/ri';

const STATUS_OPTS = ['All', 'New', 'Pending Approval', 'In Progress', 'Completed', 'Closed'];

export default function SRList() {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [regionFilter, setRegionFilter] = useState('All');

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

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <SRTable srs={filtered} />
            </div>
        </div>
    );
}
