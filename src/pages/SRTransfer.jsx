import { useState } from 'react';
import { mockSRs, mockSRTransfers, REGIONS } from '../services/mockData';
import { RiExchangeLine, RiAddLine, RiCloseLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import StatusBadge from '../components/common/StatusBadge';

const TRANSFER_REASONS = ['No local technician available', 'Customer requested preferred SC', 'Specialized repair needed', 'Part unavailable at current location', 'Other'];

export default function SRTransfer() {
    const [transfers, setTransfers] = useState(mockSRTransfers);
    const [modal, setModal] = useState(false);
    const [selectedSRs, setSelectedSRs] = useState([]);
    const [form, setForm] = useState({ to: '', reason: TRANSFER_REASONS[0] });

    const availableSRs = mockSRs.filter(sr => !['Completed', 'Closed'].includes(sr.status));
    const toggleSR = (id) => setSelectedSRs(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

    const handleTransfer = () => {
        if (!selectedSRs.length) { toast.error('Select at least one SR'); return; }
        if (!form.to) { toast.error('Select destination'); return; }
        const newTransfers = selectedSRs.map(srId => {
            const sr = mockSRs.find(s => s.id === srId);
            return {
                id: `SRT${Date.now()}-${srId}`, transferNo: `SRT/${new Date().getFullYear()}/${String(transfers.length + 1).padStart(3, '0')}`,
                srNumber: sr.srNumber, srId, from: sr.region, to: form.to, date: new Date().toISOString().split('T')[0],
                status: 'Pending', reason: form.reason, initiatedBy: 'Current User',
            };
        });
        setTransfers(ts => [...newTransfers, ...ts]);
        setModal(false);
        setSelectedSRs([]);
        toast.success(`${selectedSRs.length} SR(s) transferred to ${form.to}!`);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiExchangeLine style={{ verticalAlign: 'middle', marginRight: 8 }} />SR Transfer</h1>
                    <p className="page-subtitle">Transfer service requests between branches or service centres</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setSelectedSRs([]); setForm({ to: '', reason: TRANSFER_REASONS[0] }); setModal(true); }}>
                    <RiAddLine /> Initiate Transfer
                </button>
            </div>

            {/* Transfer History */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr><th>Transfer No</th><th>SR Number</th><th>From</th><th>To</th><th>Date</th><th>Reason</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        {transfers.map(t => (
                            <tr key={t.id}>
                                <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{t.transferNo}</span></td>
                                <td><span style={{ fontWeight: 600 }}>{t.srNumber}</span></td>
                                <td>{t.from}</td>
                                <td><strong>{t.to}</strong></td>
                                <td>{t.date}</td>
                                <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', maxWidth: 200 }}>{t.reason}</td>
                                <td><span className={`badge ${t.status === 'Received' ? 'badge-completed' : 'badge-pending'}`}>{t.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Initiate Transfer Modal */}
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">Initiate SR Transfer</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>

                        <div className="alert alert-info" style={{ marginBottom: 14 }}>Select one or more service requests to transfer.</div>

                        <div style={{ maxHeight: 280, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 10, marginBottom: 16 }}>
                            <table className="table" style={{ marginBottom: 0 }}>
                                <thead><tr><th style={{ width: 40 }}></th><th>SR Number</th><th>Customer</th><th>Watch</th><th>Current Region</th><th>Status</th></tr></thead>
                                <tbody>
                                    {availableSRs.map(sr => (
                                        <tr key={sr.id} onClick={() => toggleSR(sr.id)} style={{ cursor: 'pointer', background: selectedSRs.includes(sr.id) ? 'var(--primary-50)' : undefined }}>
                                            <td><input type="checkbox" checked={selectedSRs.includes(sr.id)} onChange={() => toggleSR(sr.id)} /></td>
                                            <td style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--primary)' }}>{sr.srNumber}</td>
                                            <td style={{ fontWeight: 600, fontSize: '0.83rem' }}>{sr.customer?.name}</td>
                                            <td style={{ fontSize: '0.83rem' }}>{sr.brand} {sr.model}</td>
                                            <td style={{ fontSize: '0.83rem' }}>{sr.region}</td>
                                            <td><StatusBadge status={sr.status} size="sm" /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div className="form-group">
                                <label className="form-label">Transfer To *</label>
                                <select className="form-select" value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))}>
                                    <option value="">Select destination</option>
                                    {REGIONS.map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Reason</label>
                                <select className="form-select" value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}>
                                    {TRANSFER_REASONS.map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleTransfer} disabled={!selectedSRs.length}>
                                Transfer {selectedSRs.length > 0 ? `(${selectedSRs.length})` : ''} SR(s)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
