import { useState } from 'react';
import { mockSRTransfers, mockSRs } from '../services/mockData';
import { RiStore2Line, RiCheckLine } from 'react-icons/ri';
import StatusBadge from '../components/common/StatusBadge';
import toast from 'react-hot-toast';

export default function SRReceived() {
    const [transfers, setTransfers] = useState(
        mockSRTransfers.map(t => ({ ...t, acknowledged: false, notes: '' }))
    );

    const pendingTransfers = transfers.filter(t => t.status === 'Pending' && !t.acknowledged);
    const receivedTransfers = transfers.filter(t => t.status === 'Received' || t.acknowledged);

    const acknowledge = (id) => {
        setTransfers(ts => ts.map(t => t.id === id ? { ...t, acknowledged: true, status: 'Received' } : t));
        toast.success('SR transfer acknowledged and received!');
    };

    const getSR = (srId) => mockSRs.find(s => s.id === srId);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiStore2Line style={{ verticalAlign: 'middle', marginRight: 8 }} />SR Received</h1>
                    <p className="page-subtitle">Acknowledge and take ownership of incoming service request transfers</p>
                </div>
                <div style={{ background: 'var(--primary-50)', color: 'var(--primary)', padding: '6px 14px', borderRadius: 8, fontSize: '0.85rem', fontWeight: 700 }}>
                    {pendingTransfers.length} Pending Incoming
                </div>
            </div>

            {/* Pending Incoming */}
            {pendingTransfers.length > 0 && (
                <>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10, color: 'var(--warning)' }}>⚠ Pending Incoming Transfers</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                        {pendingTransfers.map(t => {
                            const sr = getSR(t.srId);
                            return (
                                <div key={t.id} className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 6 }}>
                                                <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.85rem' }}>{t.transferNo}</span>
                                                <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t.srNumber}</span>
                                                <span className="badge badge-pending">Pending</span>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, auto)', gap: '4px 20px', fontSize: '0.83rem' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Customer</span>
                                                <span style={{ color: 'var(--text-secondary)' }}>Product</span>
                                                <span style={{ color: 'var(--text-secondary)' }}>From Branch</span>
                                                <span style={{ color: 'var(--text-secondary)' }}>Date</span>
                                                <strong>{sr?.customer?.name || '—'}</strong>
                                                <strong>{sr?.brand} {sr?.model}</strong>
                                                <strong>{t.from}</strong>
                                                <strong>{t.date}</strong>
                                            </div>
                                            {t.reason && <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Reason: {t.reason}</div>}
                                        </div>
                                        <button className="btn btn-success" onClick={() => acknowledge(t.id)}>
                                            <RiCheckLine /> Acknowledge & Receive
                                        </button>
                                    </div>
                                    {sr && <div style={{ marginTop: 8 }}><StatusBadge status={sr.status} size="sm" /></div>}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Received History */}
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10 }}>Transfer History</div>
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr><th>Transfer No</th><th>SR Number</th><th>Customer</th><th>Product</th><th>From Branch</th><th>Date</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        {[...receivedTransfers, ...pendingTransfers].map(t => {
                            const sr = getSR(t.srId);
                            return (
                                <tr key={t.id}>
                                    <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{t.transferNo}</span></td>
                                    <td>{t.srNumber}</td>
                                    <td>{sr?.customer?.name || '—'}</td>
                                    <td>{sr ? `${sr.brand} ${sr.model}` : '—'}</td>
                                    <td>{t.from}</td>
                                    <td>{t.date}</td>
                                    <td><span className={`badge ${t.status === 'Received' || t.acknowledged ? 'badge-completed' : 'badge-pending'}`}>{t.acknowledged ? 'Received' : t.status}</span></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
