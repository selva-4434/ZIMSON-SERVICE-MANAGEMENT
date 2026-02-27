import { useState } from 'react';
import { mockSpareTransfers, mockSpares, REGIONS } from '../../services/mockData';
import { RiAddLine, RiCheckLine, RiCloseLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

export default function SpareTransfer() {
    const [transfers, setTransfers] = useState(mockSpareTransfers);
    const [modal, setModal] = useState(false);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({ from: '', to: '', items: [{ spareId: '', qty: 1 }] });
    const [itemStatuses, setItemStatuses] = useState({});

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const setItem = (i, k, v) => setForm(f => { const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items }; });

    const createTransfer = () => {
        if (!form.from || !form.to) { toast.error('Select source and destination'); return; }
        if (form.from === form.to) { toast.error('Source and destination must differ'); return; }
        const newT = {
            id: `ST${Date.now()}`, transferNo: `STR/${new Date().getFullYear()}/${String(transfers.length + 1).padStart(3, '0')}`,
            from: form.from, to: form.to, date: new Date().toISOString().split('T')[0], status: 'Pending',
            items: form.items.map(i => ({ spareId: i.spareId, name: mockSpares.find(s => s.id === i.spareId)?.name || '—', qty: Number(i.qty) })),
        };
        setTransfers(ts => [newT, ...ts]);
        setModal(false);
        toast.success(`Transfer ${newT.transferNo} created!`);
    };

    const markItem = (transferId, spareId, status) => {
        setItemStatuses(s => ({ ...s, [`${transferId}-${spareId}`]: status }));
        toast.success(`Item marked as ${status}`);
    };

    const getItemStatus = (transferId, spareId) => itemStatuses[`${transferId}-${spareId}`] || 'Pending';

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Spare Transfer</h1>
                    <p className="page-subtitle">Transfer spare parts between stores and service centres</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setForm({ from: '', to: '', items: [{ spareId: '', qty: 1 }] }); setModal(true); }}><RiAddLine /> New Transfer</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
                {/* Transfer List */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.9rem' }}>All Transfers</div>
                    {transfers.map(t => (
                        <div key={t.id} onClick={() => setSelected(t)}
                            style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer', background: selected?.id === t.id ? 'var(--primary-50)' : 'transparent', transition: 'background 0.15s' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--primary)' }}>{t.transferNo}</span>
                                <span className={`badge ${t.status === 'Received' ? 'badge-completed' : 'badge-pending'}`}>{t.status}</span>
                            </div>
                            <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{t.from} → {t.to}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{t.date} • {t.items.length} items</div>
                        </div>
                    ))}
                </div>

                {/* Transfer Detail */}
                {selected ? (
                    <div className="card">
                        <div className="card-header">
                            <div>
                                <div className="card-title">{selected.transferNo}</div>
                                <div className="card-subtitle">{selected.from} → {selected.to} • {selected.date}</div>
                            </div>
                            <span className={`badge ${selected.status === 'Received' ? 'badge-completed' : 'badge-pending'}`}>{selected.status}</span>
                        </div>
                        <table className="table">
                            <thead><tr><th>Part</th><th>Qty</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                {selected.items.map((item, i) => {
                                    const st = getItemStatus(selected.id, item.spareId);
                                    return (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 600 }}>{item.name}</td>
                                            <td>{item.qty}</td>
                                            <td>
                                                <span className={`badge ${st === 'Received' ? 'badge-completed' : st === 'Rejected' ? 'badge-rejected' : 'badge-pending'}`}>{st}</span>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button className="btn btn-sm btn-success" onClick={() => markItem(selected.id, item.spareId, 'Received')} disabled={st !== 'Pending'}><RiCheckLine /> Receive</button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => markItem(selected.id, item.spareId, 'Rejected')} disabled={st !== 'Pending'}><RiCloseLine /> Reject</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: 8, opacity: 0.3 }}>📦</div>
                            <div>Select a transfer to review items</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 540 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">New Spare Transfer</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                            <div className="form-group">
                                <label className="form-label">From (Source) *</label>
                                <select className="form-select" value={form.from} onChange={e => set('from', e.target.value)}>
                                    <option value="">Select location</option>
                                    {REGIONS.map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">To (Destination) *</label>
                                <select className="form-select" value={form.to} onChange={e => set('to', e.target.value)}>
                                    <option value="">Select location</option>
                                    {REGIONS.filter(r => r !== form.from).map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: 8 }}>Items to Transfer</div>
                        {form.items.map((item, i) => (
                            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                <select className="form-select" value={item.spareId} onChange={e => setItem(i, 'spareId', e.target.value)} style={{ flex: 3 }}>
                                    <option value="">Select spare</option>
                                    {mockSpares.map(s => <option key={s.id} value={s.id}>{s.name} (Stock: {s.stock})</option>)}
                                </select>
                                <input type="number" className="form-input" value={item.qty} min={1} onChange={e => setItem(i, 'qty', e.target.value)} style={{ width: 80 }} placeholder="Qty" />
                            </div>
                        ))}
                        <button className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, items: [...f.items, { spareId: '', qty: 1 }] }))}><RiAddLine /> Add Item</button>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={createTransfer}>Create Transfer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
