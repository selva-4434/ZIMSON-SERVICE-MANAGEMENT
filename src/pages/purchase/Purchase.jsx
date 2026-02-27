import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockPurchaseOrders, mockVendors, mockSpares } from '../../services/mockData';
import { RiAddLine, RiCloseLine, RiCheckLine, RiShoppingCart2Line } from 'react-icons/ri';
import toast from 'react-hot-toast';

const TABS = ['PO List', 'Create PO', 'GRN'];
const APPROVAL_LEVELS = ['Draft', 'Submitted', 'Manager Approved', 'Director Approved', 'Ordered'];

export default function Purchase() {
    const { tab } = useParams();
    const navigate = useNavigate();
    const activeTab = TABS.find(t => t.toLowerCase().replace(' ', '-') === tab) || 'PO List';

    const [orders, setOrders] = useState(mockPurchaseOrders);
    const [form, setForm] = useState({ vendor: '', items: [{ spareId: '', qty: 1, rate: 0 }], notes: '' });
    const [grnPO, setGrnPO] = useState(null);
    const [grnQtys, setGrnQtys] = useState({});

    const setItem = (i, k, v) => setForm(f => { const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items }; });

    const lineItems = form.items.map(item => {
        const sp = mockSpares.find(s => s.id === item.spareId);
        const rate = item.rate || sp?.rate || 0;
        return { ...item, name: sp?.name || '', rate, total: item.qty * rate, gstRate: sp?.gstRate || 18 };
    });
    const grandTotal = lineItems.reduce((s, i) => s + i.total, 0);

    const createPO = () => {
        if (!form.vendor) { toast.error('Select a vendor'); return; }
        const po = {
            id: `PO${Date.now()}`, poNumber: `PO/${new Date().getFullYear()}/${String(orders.length + 1).padStart(3, '0')}`,
            vendor: form.vendor, date: new Date().toISOString().split('T')[0],
            status: 'Draft', approvalLevel: 0,
            items: lineItems.map(i => ({ spareId: i.spareId, name: i.name, qty: Number(i.qty), rate: i.rate, total: i.total })),
            totalAmount: grandTotal, grnCreated: false,
        };
        setOrders(os => [po, ...os]);
        toast.success(`${po.poNumber} created as Draft!`);
        navigate('/purchase');
    };

    const advanceApproval = (poId) => {
        setOrders(os => os.map(po => {
            if (po.id !== poId) return po;
            const nextLevel = po.approvalLevel + 1;
            return { ...po, approvalLevel: nextLevel, status: APPROVAL_LEVELS[Math.min(nextLevel, APPROVAL_LEVELS.length - 1)] };
        }));
        toast.success('PO approval advanced!');
    };

    const createGRN = () => {
        if (!grnPO) return;
        setOrders(os => os.map(po => po.id === grnPO.id ? { ...po, grnCreated: true } : po));
        toast.success(`GRN created for ${grnPO.poNumber}. Inventory updated!`);
        setGrnPO(null);
    };

    const approvedPOs = orders.filter(po => !po.grnCreated && (po.status === 'Director Approved' || po.status === 'Ordered' || po.approvalLevel >= 2));

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiShoppingCart2Line style={{ verticalAlign: 'middle', marginRight: 8 }} />Purchase</h1>
                    <p className="page-subtitle">Purchase orders, approval workflow, and goods receipt</p>
                </div>
            </div>

            <div className="tabs" style={{ marginBottom: 20 }}>
                {TABS.map(t => (
                    <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`}
                        onClick={() => navigate(`/purchase/${t.toLowerCase().replace(' ', '-')}`)}>
                        {t}
                    </button>
                ))}
            </div>

            {/* PO List */}
            {activeTab === 'PO List' && (
                <div className="table-wrapper">
                    <table className="table">
                        <thead><tr><th>PO Number</th><th>Vendor</th><th>Date</th><th style={{ textAlign: 'right' }}>Total (₹)</th><th>Approval Level</th><th>Status</th><th>GRN</th><th>Actions</th></tr></thead>
                        <tbody>
                            {orders.map(po => {
                                const vendor = mockVendors.find(v => v.id === po.vendor);
                                return (
                                    <tr key={po.id}>
                                        <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{po.poNumber}</span></td>
                                        <td style={{ fontWeight: 600 }}>{vendor?.name || po.vendor}</td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{po.date}</td>
                                        <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{po.totalAmount?.toLocaleString('en-IN')}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                {APPROVAL_LEVELS.slice(0, -1).map((lvl, i) => (
                                                    <div key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: po.approvalLevel > i ? 'var(--primary)' : 'var(--border)' }} title={lvl} />
                                                ))}
                                            </div>
                                        </td>
                                        <td><span style={{ fontSize: '0.78rem', fontWeight: 600, color: po.status === 'Draft' ? 'var(--text-secondary)' : 'var(--primary)' }}>{po.status}</span></td>
                                        <td>{po.grnCreated ? <span className="badge badge-completed">Done</span> : <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>—</span>}</td>
                                        <td>
                                            {po.approvalLevel < 4 && (
                                                <button className="btn btn-sm btn-secondary" onClick={() => advanceApproval(po.id)}>Approve →</button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create PO */}
            {activeTab === 'Create PO' && (
                <div className="card" style={{ maxWidth: 700 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Vendor *</label>
                            <select className="form-select" value={form.vendor} onChange={e => setForm(f => ({ ...f, vendor: e.target.value }))}>
                                <option value="">Select vendor</option>
                                {mockVendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <table className="table" style={{ marginBottom: 12 }}>
                        <thead><tr><th>Spare Part</th><th>Qty</th><th>Rate (₹)</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead>
                        <tbody>
                            {lineItems.map((item, i) => (
                                <tr key={i}>
                                    <td>
                                        <select className="form-select" value={item.spareId} onChange={e => setItem(i, 'spareId', e.target.value)}>
                                            <option value="">Select spare</option>
                                            {mockSpares.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </td>
                                    <td><input type="number" className="form-input" value={item.qty} min={1} onChange={e => setItem(i, 'qty', e.target.value)} style={{ width: 80 }} /></td>
                                    <td><input type="number" className="form-input" value={item.rate} min={0} onChange={e => setItem(i, 'rate', Number(e.target.value))} style={{ width: 100 }} /></td>
                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{item.total.toLocaleString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, items: [...f.items, { spareId: '', qty: 1, rate: 0 }] }))}><RiAddLine /> Add Item</button>
                    <div style={{ marginTop: 16, textAlign: 'right', fontWeight: 800, fontSize: '1rem', color: 'var(--primary)' }}>
                        Grand Total: ₹{grandTotal.toLocaleString('en-IN')}
                    </div>
                    <div className="form-group" style={{ marginTop: 12 }}>
                        <label className="form-label">Notes</label>
                        <textarea className="form-textarea" rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any special instructions…" />
                    </div>
                    <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
                        <button className="btn btn-primary" onClick={createPO}><RiCheckLine /> Create Purchase Order</button>
                    </div>
                </div>
            )}

            {/* GRN */}
            {activeTab === 'GRN' && (
                <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 12 }}>Approved POs awaiting GRN</div>
                    {approvedPOs.length === 0 && <div className="alert alert-info">No POs awaiting GRN. Approve POs in the PO List first.</div>}
                    {approvedPOs.map(po => {
                        const vendor = mockVendors.find(v => v.id === po.vendor);
                        return (
                            <div key={po.id} className="card" style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                    <div>
                                        <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{po.poNumber}</div>
                                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{vendor?.name} • {po.date}</div>
                                    </div>
                                    <button className="btn btn-success" onClick={() => { setGrnPO(po); createGRN(); }}>
                                        <RiCheckLine /> Receive GRN
                                    </button>
                                </div>
                                <table className="table"><thead><tr><th>Part</th><th>Ordered Qty</th><th>Received Qty</th></tr></thead>
                                    <tbody>{po.items.map((item, i) => (
                                        <tr key={i}><td>{item.name}</td><td>{item.qty}</td>
                                            <td><input type="number" className="form-input" defaultValue={item.qty} style={{ width: 80 }} /></td>
                                        </tr>
                                    ))}</tbody>
                                </table>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
