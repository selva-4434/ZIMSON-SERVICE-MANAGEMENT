import { useState } from 'react';
import { mockWarranty, mockSRs } from '../services/mockData';
import { RiShieldCheckLine, RiSearchLine, RiCheckboxCircleLine, RiCloseCircleLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Warranty() {
    const [warranties, setWarranties] = useState(mockWarranty);
    const [search, setSearch] = useState('');
    const [checkSerial, setCheckSerial] = useState('');
    const [checkResult, setCheckResult] = useState(null);

    const handleCheck = () => {
        if (!checkSerial.trim()) { toast.error('Enter a serial number or SR#'); return; }
        const w = warranties.find(w => w.serial?.toLowerCase().includes(checkSerial.toLowerCase()) || w.srNumber?.toLowerCase().includes(checkSerial.toLowerCase()));
        setCheckResult(w || 'not-found');
    };

    const filtered = warranties.filter(w => {
        const q = search.toLowerCase();
        return !q || w.customer.toLowerCase().includes(q) || w.srNumber.toLowerCase().includes(q) || w.brand.toLowerCase().includes(q) || w.serial?.toLowerCase().includes(q);
    });

    const isExpired = (dateStr) => dateStr && new Date(dateStr) < new Date();

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiShieldCheckLine style={{ verticalAlign: 'middle', marginRight: 8 }} />Warranty Management</h1>
                    <p className="page-subtitle">Company and service warranty tracking</p>
                </div>
            </div>

            {/* Quick Check */}
            <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, var(--primary-50), #f0fdf4)' }}>
                <div className="card-title" style={{ marginBottom: 12 }}>🔍 Quick Warranty Check</div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div className="search-input-wrap" style={{ flex: 1, minWidth: 280 }}>
                        <RiSearchLine className="search-icon" />
                        <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Enter Serial No. or SR Number…"
                            value={checkSerial} onChange={e => { setCheckSerial(e.target.value); setCheckResult(null); }} />
                    </div>
                    <button className="btn btn-primary" onClick={handleCheck}>Check Warranty</button>
                </div>
                {checkResult && checkResult !== 'not-found' && (
                    <div className="alert alert-success" style={{ marginTop: 12 }}>
                        <div>
                            <strong>{checkResult.brand} {checkResult.model}</strong> — Serial: {checkResult.serial}<br />
                            <span style={{ fontSize: '0.82rem' }}>Customer: {checkResult.customer}</span>
                        </div>
                        <div style={{ marginTop: 8, display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.84rem' }}>
                            <span>
                                <strong>Company Warranty:</strong> {checkResult.companyWarranty ? (isExpired(checkResult.companyWarrantyExpiry) ? <span style={{ color: 'var(--danger)' }}>Expired ({checkResult.companyWarrantyExpiry})</span> : <span style={{ color: 'var(--success)' }}>Valid until {checkResult.companyWarrantyExpiry}</span>) : 'Not covered'}
                            </span>
                            <span>
                                <strong>Service Warranty:</strong> {checkResult.serviceWarranty ? (isExpired(checkResult.serviceWarrantyExpiry) ? <span style={{ color: 'var(--danger)' }}>Expired ({checkResult.serviceWarrantyExpiry})</span> : <span style={{ color: 'var(--success)' }}>Valid until {checkResult.serviceWarrantyExpiry}</span>) : 'Not covered'}
                            </span>
                        </div>
                    </div>
                )}
                {checkResult === 'not-found' && (
                    <div className="alert alert-warning" style={{ marginTop: 12 }}>No warranty record found for "<strong>{checkSerial}</strong>"</div>
                )}
            </div>

            {/* Warranty Records */}
            <div className="filter-bar" style={{ marginBottom: 14 }}>
                <div className="search-input-wrap">
                    <RiSearchLine className="search-icon" />
                    <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search warranties…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>SR Number</th>
                            <th>Customer</th>
                            <th>Brand / Model</th>
                            <th>Serial No</th>
                            <th>Company Warranty</th>
                            <th>Service Warranty</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(w => (
                            <tr key={w.id}>
                                <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{w.srNumber}</span></td>
                                <td style={{ fontWeight: 600 }}>{w.customer}</td>
                                <td>{w.brand} {w.model}</td>
                                <td><span style={{ fontFamily: 'monospace', fontSize: '0.76rem' }}>{w.serial || '—'}</span></td>
                                <td>
                                    {w.companyWarranty ? (
                                        <span style={{ fontSize: '0.8rem', color: isExpired(w.companyWarrantyExpiry) ? 'var(--danger)' : 'var(--success)' }}>
                                            {isExpired(w.companyWarrantyExpiry) ? '✗ Expired' : '✓ Valid'} ({w.companyWarrantyExpiry})
                                        </span>
                                    ) : <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Not covered</span>}
                                </td>
                                <td>
                                    {w.serviceWarranty ? (
                                        <span style={{ fontSize: '0.8rem', color: isExpired(w.serviceWarrantyExpiry) ? 'var(--danger)' : 'var(--success)' }}>
                                            {isExpired(w.serviceWarrantyExpiry) ? '✗ Expired' : '✓ Valid'} ({w.serviceWarrantyExpiry})
                                        </span>
                                    ) : <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Not covered</span>}
                                </td>
                                <td><span className={`badge ${w.status === 'Active' ? 'badge-completed' : 'badge-rejected'}`}>{w.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
