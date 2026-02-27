import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockSRs, mockSpares, mockSpareInward, mockSRTransfers, REGIONS } from '../services/mockData';
import { RiBarChartBoxLine, RiDownloadLine, RiFilterLine } from 'react-icons/ri';
import { format, subDays } from 'date-fns';
import toast from 'react-hot-toast';
import StatusBadge from '../components/common/StatusBadge';

const REPORT_TYPES = [
    { key: 'sr-booking', label: 'Service Booking Report' },
    { key: 'sr-aging', label: 'SR Aging Report' },
    { key: 'inventory-stock', label: 'Inventory Stock Report' },
    { key: 'inward-transfer', label: 'Spare Inward & Transfer' },
    { key: 'revenue', label: 'Revenue Summary Report' },
    { key: 'sr-transfer', label: 'SR Transfer Report' },
    { key: 'technician', label: 'Technician Report' },
    { key: 'tax-hsn', label: 'Tax Report — HSN' },
    { key: 'gstr', label: 'GSTR Report' },
];

export default function Reports() {
    const { type } = useParams();
    const navigate = useNavigate();
    const activeReport = REPORT_TYPES.find(r => r.key === type) || REPORT_TYPES[0];
    const [region, setRegion] = useState('All');
    const [dateFrom, setDateFrom] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
    const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

    const exportReport = (fmt) => toast.success(`${activeReport.label} exported as ${fmt}!`);

    // Filtered SRs for most reports
    const filteredSRs = mockSRs.filter(sr => region === 'All' || sr.region === region);

    const renderReport = () => {
        switch (activeReport.key) {
            case 'sr-booking':
                return (
                    <table className="table">
                        <thead><tr><th>SR Number</th><th>Customer</th><th>Brand/Model</th><th>Service Type</th><th>Region</th><th>Date</th><th>Status</th><th style={{ textAlign: 'right' }}>Amount (₹)</th></tr></thead>
                        <tbody>
                            {filteredSRs.map(sr => (
                                <tr key={sr.id}>
                                    <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{sr.srNumber}</td>
                                    <td>{sr.customer?.name}</td>
                                    <td>{sr.brand} {sr.model}</td>
                                    <td style={{ fontSize: '0.82rem' }}>{sr.serviceType}</td>
                                    <td>{sr.region}</td>
                                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{sr.createdAt}</td>
                                    <td><StatusBadge status={sr.status} size="sm" /></td>
                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{sr.estimateAmount?.toLocaleString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                );

            case 'sr-aging':
                return (
                    <table className="table">
                        <thead><tr><th>SR Number</th><th>Customer</th><th>Brand/Model</th><th>Created</th><th>Days Open</th><th>Status</th><th>Region</th></tr></thead>
                        <tbody>
                            {filteredSRs.filter(sr => !['Completed', 'Closed'].includes(sr.status)).map(sr => {
                                const days = Math.floor((Date.now() - new Date(sr.createdAt)) / 86400000);
                                return (
                                    <tr key={sr.id}>
                                        <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{sr.srNumber}</td>
                                        <td>{sr.customer?.name}</td>
                                        <td>{sr.brand} {sr.model}</td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{sr.createdAt}</td>
                                        <td><span style={{ fontWeight: 700, color: days > 14 ? 'var(--danger)' : days > 7 ? 'var(--warning)' : 'var(--success)' }}>{days}d</span></td>
                                        <td><StatusBadge status={sr.status} size="sm" /></td>
                                        <td>{sr.region}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                );

            case 'inventory-stock':
                return (
                    <table className="table">
                        <thead><tr><th>SKU</th><th>Name</th><th>Category</th><th style={{ textAlign: 'center' }}>Stock</th><th style={{ textAlign: 'center' }}>Min Stock</th><th style={{ textAlign: 'right' }}>Rate (₹)</th><th style={{ textAlign: 'right' }}>Stock Value (₹)</th><th>Status</th></tr></thead>
                        <tbody>
                            {mockSpares.map(s => (
                                <tr key={s.id}>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.76rem' }}>{s.sku}</td>
                                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                                    <td style={{ fontSize: '0.82rem' }}>{s.category}</td>
                                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{s.stock}</td>
                                    <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{s.minStock}</td>
                                    <td style={{ textAlign: 'right' }}>₹{s.rate.toLocaleString('en-IN')}</td>
                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{(s.stock * s.rate).toLocaleString('en-IN')}</td>
                                    <td><span className={`badge ${s.stock <= s.minStock ? 'badge-rejected' : 'badge-completed'}`}>{s.stock <= s.minStock ? 'Low Stock' : 'OK'}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                );

            case 'revenue':
                const paid = filteredSRs.filter(s => s.paymentStatus === 'Paid');
                const pending = filteredSRs.filter(s => s.paymentStatus !== 'Paid');
                const totalRevenue = paid.reduce((s, sr) => s + sr.estimateAmount, 0);
                return (
                    <div>
                        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 20 }}>
                            {[
                                { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, color: '#16a34a' },
                                { label: 'Pending Collection', value: `₹${pending.reduce((s, sr) => s + sr.estimateAmount, 0).toLocaleString('en-IN')}`, color: '#d97706' },
                                { label: 'Paid Invoices', value: paid.length, color: '#1A3C6E' },
                            ].map(s => (
                                <div className="stat-card" key={s.label}>
                                    <div><div className="stat-value" style={{ color: s.color }}>{s.value}</div><div className="stat-label">{s.label}</div></div>
                                </div>
                            ))}
                        </div>
                        <table className="table">
                            <thead><tr><th>SR Number</th><th>Customer</th><th>Date</th><th>Amount (₹)</th><th>Payment Status</th></tr></thead>
                            <tbody>
                                {filteredSRs.map(sr => (
                                    <tr key={sr.id}>
                                        <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{sr.srNumber}</td>
                                        <td>{sr.customer?.name}</td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{sr.createdAt}</td>
                                        <td style={{ fontWeight: 700 }}>₹{sr.estimateAmount?.toLocaleString('en-IN')}</td>
                                        <td><span className={`badge ${sr.paymentStatus === 'Paid' ? 'badge-completed' : 'badge-pending'}`}>{sr.paymentStatus}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );

            case 'sr-transfer':
                return (
                    <table className="table">
                        <thead><tr><th>Transfer No</th><th>SR Number</th><th>From</th><th>To</th><th>Date</th><th>Reason</th><th>Status</th></tr></thead>
                        <tbody>
                            {mockSRTransfers.map(t => (
                                <tr key={t.id}>
                                    <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{t.transferNo}</td>
                                    <td>{t.srNumber}</td>
                                    <td>{t.from}</td>
                                    <td><strong>{t.to}</strong></td>
                                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{t.date}</td>
                                    <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{t.reason}</td>
                                    <td><span className={`badge ${t.status === 'Received' ? 'badge-completed' : 'badge-pending'}`}>{t.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                );

            case 'tax-hsn':
                return (
                    <table className="table">
                        <thead><tr><th>HSN Code</th><th>Description</th><th>GST Rate</th><th style={{ textAlign: 'right' }}>Taxable Value (₹)</th><th style={{ textAlign: 'right' }}>CGST</th><th style={{ textAlign: 'right' }}>SGST</th><th style={{ textAlign: 'right' }}>Total Tax</th></tr></thead>
                        <tbody>
                            {mockSpares.map(s => {
                                const taxable = s.stock * s.rate;
                                const cgst = Math.round(taxable * s.gstRate / 200);
                                const sgst = cgst;
                                return (
                                    <tr key={s.id}>
                                        <td style={{ fontFamily: 'monospace' }}>{s.hsn}</td>
                                        <td>{s.name}</td>
                                        <td>{s.gstRate}%</td>
                                        <td style={{ textAlign: 'right' }}>₹{taxable.toLocaleString('en-IN')}</td>
                                        <td style={{ textAlign: 'right' }}>₹{cgst.toLocaleString('en-IN')}</td>
                                        <td style={{ textAlign: 'right' }}>₹{sgst.toLocaleString('en-IN')}</td>
                                        <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{(cgst + sgst).toLocaleString('en-IN')}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                );

            default:
                return (
                    <div className="alert alert-info">
                        <span>This report is being generated. Please check back shortly.</span>
                    </div>
                );
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiBarChartBoxLine style={{ verticalAlign: 'middle', marginRight: 8 }} />Reports</h1>
                    <p className="page-subtitle">{activeReport.label}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => exportReport('Excel')}><RiDownloadLine /> Excel</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => exportReport('PDF')}><RiDownloadLine /> PDF</button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20, alignItems: 'start' }}>
                {/* Report Selector */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    {REPORT_TYPES.map(r => (
                        <div key={r.key} onClick={() => navigate(`/reports/${r.key}`)}
                            style={{
                                padding: '10px 16px', cursor: 'pointer', fontWeight: activeReport.key === r.key ? 700 : 500,
                                background: activeReport.key === r.key ? 'var(--primary-50)' : 'transparent',
                                color: activeReport.key === r.key ? 'var(--primary)' : 'var(--text)',
                                borderLeft: activeReport.key === r.key ? '3px solid var(--primary)' : '3px solid transparent',
                                fontSize: '0.83rem', transition: 'background 0.15s', borderBottom: '1px solid var(--border-light)'
                            }}>
                            {r.label}
                        </div>
                    ))}
                </div>

                {/* Report Body */}
                <div>
                    {/* Filters */}
                    <div className="filter-bar" style={{ marginBottom: 16 }}>
                        <RiFilterLine style={{ color: 'var(--text-secondary)' }} />
                        <input type="date" className="form-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ width: 150 }} />
                        <span style={{ color: 'var(--text-secondary)' }}>to</span>
                        <input type="date" className="form-input" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ width: 150 }} />
                        <select className="form-select" value={region} onChange={e => setRegion(e.target.value)}>
                            <option>All</option>
                            {REGIONS.map(r => <option key={r}>{r}</option>)}
                        </select>
                    </div>

                    <div className="table-wrapper">
                        {renderReport()}
                    </div>
                </div>
            </div>
        </div>
    );
}
