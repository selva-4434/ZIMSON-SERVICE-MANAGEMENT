import { useState } from 'react';
import { mockSpareInward, mockVendors, mockSpares } from '../../services/mockData';
import { RiAddLine, RiDownloadLine, RiQrCodeLine, RiCloseLine, RiCheckLine } from 'react-icons/ri';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const GST_MODES = ['CGST+SGST', 'IGST'];

export default function SpareInward() {
    const [inwards, setInwards] = useState(mockSpareInward);
    const [modal, setModal] = useState(false);
    const [previewModal, setPreviewModal] = useState(null);
    const [form, setForm] = useState({ vendor: '', date: format(new Date(), 'yyyy-MM-dd'), gstMode: 'CGST+SGST', items: [{ spareId: '', name: '', qty: 1, rate: 0, gstRate: 18 }] });

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const setItem = (i, k, v) => setForm(f => { const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items }; });
    const addItem = () => setForm(f => ({ ...f, items: [...f.items, { spareId: '', name: '', qty: 1, rate: 0, gstRate: 18 }] }));
    const fillSpare = (i, spId) => {
        const sp = mockSpares.find(s => s.id === spId);
        setItem(i, 'spareId', spId);
        if (sp) { setItem(i, 'name', sp.name); setItem(i, 'rate', sp.rate); setItem(i, 'gstRate', sp.gstRate); }
    };

    const calcItem = (item) => {
        const base = item.qty * item.rate;
        const tax = Math.round(base * item.gstRate / 100);
        return { ...item, base, tax, total: base + tax };
    };

    const lineItems = form.items.map(calcItem);
    const totalBase = lineItems.reduce((s, i) => s + i.base, 0);
    const totalTax = lineItems.reduce((s, i) => s + i.tax, 0);
    const grandTotal = totalBase + totalTax;

    const handlePreview = () => {
        if (!form.vendor) { toast.error('Select a vendor'); return; }
        setPreviewModal({ ...form, lineItems, totalBase, totalTax, grandTotal });
    };

    const handleSave = () => {
        const newEntry = {
            id: `IN${Date.now()}`,
            inwardNo: `SIN/${new Date().getFullYear()}/${String(inwards.length + 1).padStart(3, '0')}`,
            vendor: form.vendor,
            date: form.date,
            status: 'Received',
            items: lineItems.map(i => ({ spareId: i.spareId, name: i.name, qty: i.qty, rate: i.rate, gstRate: i.gstRate, total: i.total })),
            totalAmount: grandTotal,
        };
        setInwards(is => [newEntry, ...is]);
        setPreviewModal(null);
        setModal(false);
        toast.success(`Inward ${newEntry.inwardNo} created!`);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Spare Inward</h1>
                    <p className="page-subtitle">{inwards.length} inward entries</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => toast.success('Import CSV with preview — UI coming!')}>Import</button>
                    <button className="btn btn-primary" onClick={() => setModal(true)}><RiAddLine /> New Inward</button>
                </div>
            </div>

            {/* List */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr><th>Inward No</th><th>Vendor</th><th>Date</th><th>Items</th><th style={{ textAlign: 'right' }}>Total (₹)</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {inwards.map(inw => {
                            const vendor = mockVendors.find(v => v.id === inw.vendor);
                            return (
                                <tr key={inw.id}>
                                    <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.8rem' }}>{inw.inwardNo}</span></td>
                                    <td><div style={{ fontWeight: 600 }}>{vendor?.name || inw.vendor}</div><div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{vendor?.city}</div></td>
                                    <td>{inw.date}</td>
                                    <td>{inw.items.length} part(s)</td>
                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{inw.totalAmount?.toLocaleString('en-IN')}</td>
                                    <td><span className={`badge ${inw.status === 'Received' ? 'badge-completed' : 'badge-pending'}`}>{inw.status}</span></td>
                                    <td>
                                        <button className="btn btn-ghost btn-sm" onClick={() => toast.success('Barcode/QR exported!')}><RiQrCodeLine /> QR</button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Create Inward Modal */}
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 720, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">New Spare Inward Entry</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                            <div className="form-group">
                                <label className="form-label">Vendor *</label>
                                <select className="form-select" value={form.vendor} onChange={e => set('vendor', e.target.value)}>
                                    <option value="">Select vendor</option>
                                    {mockVendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">GST Mode</label>
                                <select className="form-select" value={form.gstMode} onChange={e => set('gstMode', e.target.value)}>
                                    {GST_MODES.map(m => <option key={m}>{m}</option>)}
                                </select>
                            </div>
                        </div>

                        <table className="table" style={{ marginBottom: 12 }}>
                            <thead>
                                <tr><th>Spare Part</th><th>Qty</th><th>Rate (₹)</th><th>GST%</th><th style={{ textAlign: 'right' }}>Total</th></tr>
                            </thead>
                            <tbody>
                                {lineItems.map((item, i) => (
                                    <tr key={i}>
                                        <td>
                                            <select className="form-select" value={item.spareId} onChange={e => fillSpare(i, e.target.value)}>
                                                <option value="">Select spare</option>
                                                {mockSpares.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                            </select>
                                        </td>
                                        <td><input type="number" className="form-input" value={item.qty} min={1} onChange={e => setItem(i, 'qty', Number(e.target.value))} style={{ width: 70 }} /></td>
                                        <td><input type="number" className="form-input" value={item.rate} min={0} onChange={e => setItem(i, 'rate', Number(e.target.value))} style={{ width: 90 }} /></td>
                                        <td>
                                            <select className="form-select" value={item.gstRate} onChange={e => setItem(i, 'gstRate', Number(e.target.value))} style={{ width: 70 }}>
                                                {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                                            </select>
                                        </td>
                                        <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{item.total.toLocaleString('en-IN')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <button className="btn btn-ghost btn-sm" onClick={addItem}><RiAddLine /> Add Part</button>

                        <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '12px 16px', marginTop: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                <span>Subtotal</span><span>₹{totalBase.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                <span>GST ({form.gstMode})</span><span>₹{totalTax.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem', color: 'var(--primary)' }}>
                                <span>Grand Total</span><span>₹{grandTotal.toLocaleString('en-IN')}</span>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-secondary" onClick={handlePreview}>Preview</button>
                            <button className="btn btn-primary" onClick={handleSave}><RiCheckLine /> Save Inward</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {previewModal && (
                <div className="modal-overlay" onClick={() => setPreviewModal(null)}>
                    <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">Inward Preview</div>
                            <button className="modal-close" onClick={() => setPreviewModal(null)}><RiCloseLine /></button>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                            Vendor: <strong>{mockVendors.find(v => v.id === previewModal.vendor)?.name}</strong> • Date: <strong>{previewModal.date}</strong>
                        </div>
                        <table className="table">
                            <thead><tr><th>Part</th><th>Qty</th><th>Rate</th><th>GST</th><th>Total</th></tr></thead>
                            <tbody>
                                {previewModal.lineItems.map((i, idx) => (
                                    <tr key={idx}><td>{i.name}</td><td>{i.qty}</td><td>₹{i.rate}</td><td>{i.gstRate}%</td><td>₹{i.total}</td></tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{ marginTop: 12, fontWeight: 700, textAlign: 'right' }}>Grand Total: ₹{previewModal.grandTotal.toLocaleString('en-IN')}</div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setPreviewModal(null)}>Back</button>
                            <button className="btn btn-primary" onClick={handleSave}><RiCheckLine /> Confirm & Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
