import { useState } from 'react';
import { mockSRs, mockSpares } from '../services/mockData';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { RiSettings4Line, RiAddLine, RiCheckLine, RiArrowRightLine } from 'react-icons/ri';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const MY_JOBS = mockSRs.filter(s => s.assignedTech);

const STATUS_FLOW = ['Received', 'Under Analysis', 'Repair in Progress', 'Quality Check', 'Completed'];

export default function TechnicianPanel() {
    const [selected, setSelected] = useState(null);
    const [jobStatuses, setJobStatuses] = useState({});
    const [sparesUsed, setSparesUsed] = useState({});
    const [showSpareModal, setShowSpareModal] = useState(false);
    const [spareQty, setSpareQty] = useState({});
    const [reEstimateModal, setReEstimateModal] = useState(false);
    const [reEstAmt, setReEstAmt] = useState('');

    const getJobStatus = (sr) => jobStatuses[sr.id] || sr.techStatus || 'Received';
    const getCurrentIdx = (sr) => STATUS_FLOW.indexOf(getJobStatus(sr));

    const advanceStatus = (sr) => {
        const idx = getCurrentIdx(sr);
        if (idx < STATUS_FLOW.length - 1) {
            const next = STATUS_FLOW[idx + 1];
            setJobStatuses(s => ({ ...s, [sr.id]: next }));
            toast.success(`Status updated to "${next}"`);
        }
    };

    const addSpares = () => {
        const used = Object.entries(spareQty)
            .filter(([, q]) => Number(q) > 0)
            .map(([id, q]) => {
                const sp = mockSpares.find(s => s.id === id);
                return { ...sp, qty: Number(q) };
            });
        setSparesUsed(s => ({ ...s, [selected.id]: [...(s[selected.id] || []), ...used] }));
        setSpareQty({});
        setShowSpareModal(false);
        toast.success('Spare parts logged!');
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Technician Work Panel</h1>
                    <p className="page-subtitle">{MY_JOBS.length} jobs assigned to you</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 20, alignItems: 'start' }}>
                {/* Jobs List */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.9rem' }}>Assigned Jobs</div>
                    {MY_JOBS.length === 0 ? <EmptyState icon="wrench" title="No jobs assigned" /> : MY_JOBS.map(sr => {
                        const st = getJobStatus(sr);
                        const isComplete = st === 'Completed';
                        return (
                            <div key={sr.id}
                                onClick={() => setSelected(sr)}
                                style={{
                                    padding: '14px 18px', borderBottom: '1px solid var(--border-light)',
                                    cursor: 'pointer', background: selected?.id === sr.id ? 'var(--primary-50)' : 'transparent',
                                    transition: 'background 0.15s',
                                }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--primary)' }}>{sr.srNumber}</span>
                                    <StatusBadge status={isComplete ? 'Completed' : 'In Progress'} size="sm" />
                                </div>
                                <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{sr.brand} {sr.model}</div>
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                                    {sr.customer?.name} • {st}
                                </div>
                                <div style={{ marginTop: 8, height: 4, borderRadius: 4, background: 'var(--border)' }}>
                                    <div style={{ width: `${((getCurrentIdx(sr) + 1) / STATUS_FLOW.length) * 100}%`, height: '100%', borderRadius: 4, background: isComplete ? 'var(--success)' : 'var(--primary)', transition: 'width 0.4s' }} />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Job Detail */}
                {selected ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {/* Job Info */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <div className="card-title">{selected.srNumber}</div>
                                    <div className="card-subtitle">{selected.brand} {selected.model} — Serial: {selected.serial || '—'}</div>
                                </div>
                                <StatusBadge status={getJobStatus(selected) === 'Completed' ? 'Completed' : 'In Progress'} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
                                {[['Customer', selected.customer?.name], ['Phone', selected.customer?.phone], ['Estimate', `₹${selected.estimateAmount?.toLocaleString('en-IN')}`]].map(([k, v]) => (
                                    <div key={k} style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px' }}>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{k}</div>
                                        <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>{v}</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 8 }}>
                                <div style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>ISSUE DESCRIPTION</div>
                                <div style={{ fontSize: '0.86rem' }}>{selected.issue}</div>
                            </div>
                        </div>

                        {/* Status Flow */}
                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 20 }}>Repair Status Flow</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: 24 }}>
                                <div style={{ position: 'absolute', top: 14, left: '10%', right: '10%', height: 2, background: 'var(--border)' }} />
                                {STATUS_FLOW.map((st, i) => {
                                    const done = i <= getCurrentIdx(selected);
                                    return (
                                        <div key={st} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 1 }}>
                                            <div style={{
                                                width: 28, height: 28, borderRadius: '50%',
                                                background: done ? 'var(--primary)' : 'var(--border)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: done ? '#fff' : 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 700,
                                            }}>{done ? <RiCheckLine /> : i + 1}</div>
                                            <div style={{ fontSize: '0.68rem', color: done ? 'var(--primary)' : 'var(--text-muted)', fontWeight: done ? 700 : 400, textAlign: 'center', maxWidth: 72 }}>{st}</div>
                                        </div>
                                    );
                                })}
                            </div>
                            {getJobStatus(selected) !== 'Completed' && (
                                <button className="btn btn-primary w-full" onClick={() => advanceStatus(selected)}>
                                    <RiArrowRightLine /> Advance to Next Stage
                                </button>
                            )}
                            {getJobStatus(selected) === 'Completed' && (
                                <div className="alert alert-success">✅ Repair completed! Ready for quality check and handover.</div>
                            )}
                        </div>

                        {/* Spare Parts */}
                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">Spare Parts Used</div>
                                <button className="btn btn-secondary btn-sm" onClick={() => setShowSpareModal(true)}>
                                    <RiAddLine /> Add Parts
                                </button>
                            </div>
                            {(sparesUsed[selected.id] || selected.spareParts || []).length === 0 ? (
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '12px 0' }}>No spare parts logged yet.</div>
                            ) : (
                                <table className="table">
                                    <thead><tr><th>Part Name</th><th>Qty</th><th style={{ textAlign: 'right' }}>Cost</th></tr></thead>
                                    <tbody>
                                        {[...(selected.spareParts || []), ...(sparesUsed[selected.id] || [])].map((p, i) => (
                                            <tr key={i}>
                                                <td>{p.name}</td>
                                                <td>{p.qty}</td>
                                                <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{(p.rate * p.qty).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Re-estimate */}
                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">Re-estimate</div>
                                <button className="btn btn-outline btn-sm" onClick={() => setReEstimateModal(true)}>Request Re-estimate</button>
                            </div>
                            <div className="alert alert-warning">
                                If the actual repair cost differs from the original estimate, raise a re-estimate request for customer approval.
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
                        <EmptyState icon="wrench" title="Select a job" desc="Click any assigned job on the left to view details and update status." />
                    </div>
                )}
            </div>

            {/* Spare Parts Modal */}
            {showSpareModal && (
                <div className="modal-overlay" onClick={() => setShowSpareModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">Log Spare Parts</div>
                            <button className="modal-close" onClick={() => setShowSpareModal(false)}>✕</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 360, overflowY: 'auto' }}>
                            {mockSpares.map(sp => (
                                <div key={sp.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{sp.name}</div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.76rem' }}>₹{sp.rate} • Stock: {sp.stock}</div>
                                    </div>
                                    <input type="number" min={0} max={sp.stock} style={{ width: 60, textAlign: 'center' }}
                                        className="form-input" value={spareQty[sp.id] || ''} placeholder="0"
                                        onChange={e => setSpareQty(q => ({ ...q, [sp.id]: e.target.value }))} />
                                </div>
                            ))}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setShowSpareModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={addSpares}>Log Parts</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Re-estimate Modal */}
            {reEstimateModal && (
                <div className="modal-overlay" onClick={() => setReEstimateModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">Request Re-estimate</div>
                            <button className="modal-close" onClick={() => setReEstimateModal(false)}>✕</button>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Revised Estimate Amount (₹)</label>
                            <input type="number" className="form-input" value={reEstAmt} onChange={e => setReEstAmt(e.target.value)} placeholder="Enter new amount" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Reason for Re-estimate</label>
                            <textarea className="form-textarea" rows={3} placeholder="Describe why the estimate has changed…" />
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setReEstimateModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={() => { setReEstimateModal(false); toast.success('Re-estimate request sent to customer!'); }}>
                                Send for Approval
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
