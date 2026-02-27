import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import { RiEyeLine, RiFileTextLine, RiArrowUpSLine, RiArrowDownSLine } from 'react-icons/ri';
import { format } from 'date-fns';

export default function SRTable({ srs = [], onView, onInvoice, loading }) {
    const navigate = useNavigate();
    const [sortField, setSortField] = useState('createdAt');
    const [sortDir, setSortDir] = useState('desc');

    const handleSort = (field) => {
        if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('asc'); }
    };

    const sorted = [...srs].sort((a, b) => {
        let av = a[sortField] ?? '', bv = b[sortField] ?? '';
        if (sortDir === 'asc') return av > bv ? 1 : -1;
        return av < bv ? 1 : -1;
    });

    const SortIcon = ({ field }) => {
        if (sortField !== field) return <span style={{ opacity: 0.3, fontSize: '0.75rem' }}>↕</span>;
        return sortDir === 'asc' ? <RiArrowUpSLine /> : <RiArrowDownSLine />;
    };

    if (!loading && srs.length === 0) {
        return <EmptyState icon="list" title="No Service Requests found" desc="Create a new SRF or adjust your filters." />;
    }

    return (
        <div className="table-wrapper">
            <table className="table">
                <thead>
                    <tr>
                        <th onClick={() => handleSort('srNumber')} style={{ cursor: 'pointer' }}>SR # <SortIcon field="srNumber" /></th>
                        <th>Customer</th>
                        <th onClick={() => handleSort('brand')} style={{ cursor: 'pointer' }}>Watch <SortIcon field="brand" /></th>
                        <th>Service Type</th>
                        <th onClick={() => handleSort('region')} style={{ cursor: 'pointer' }}>Region <SortIcon field="region" /></th>
                        <th onClick={() => handleSort('status')} style={{ cursor: 'pointer' }}>Status <SortIcon field="status" /></th>
                        <th>Estimate</th>
                        <th onClick={() => handleSort('createdAt')} style={{ cursor: 'pointer' }}>Date <SortIcon field="createdAt" /></th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {sorted.map(sr => (
                        <tr key={sr.id}>
                            <td>
                                <span style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.8rem' }}>{sr.srNumber}</span>
                            </td>
                            <td>
                                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{sr.customer?.name}</div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{sr.customer?.phone}</div>
                            </td>
                            <td>
                                <div style={{ fontWeight: 600 }}>{sr.brand}</div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{sr.model}</div>
                            </td>
                            <td style={{ fontSize: '0.82rem' }}>{sr.serviceType}</td>
                            <td>
                                <span className="badge badge-ho" style={{ fontSize: '0.7rem' }}>{sr.region}</span>
                            </td>
                            <td><StatusBadge status={sr.status} size="sm" /></td>
                            <td style={{ fontWeight: 600 }}>₹{sr.estimateAmount?.toLocaleString('en-IN') ?? '—'}</td>
                            <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                {sr.createdAt ? format(new Date(sr.createdAt), 'dd MMM yyyy') : '—'}
                            </td>
                            <td>
                                <div className="table-actions">
                                    <button className="btn btn-ghost btn-sm btn-icon" title="View" onClick={() => onView ? onView(sr) : navigate(`/srf/${sr.id}`)}>
                                        <RiEyeLine />
                                    </button>
                                    {(sr.status === 'Completed' || sr.status === 'Closed') && (
                                        <button className="btn btn-secondary btn-sm btn-icon" title="Invoice" onClick={() => onInvoice ? onInvoice(sr) : navigate(`/invoice/${sr.id}`)}>
                                            <RiFileTextLine />
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
