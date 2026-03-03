import { useState } from 'react';
import { mockSpares, REGIONS } from '../services/mockData';
import {
    RiTruckLine, RiSearchLine, RiCheckboxCircleLine,
    RiArrowRightLine, RiTimeLine, RiFileTextLine,
    RiAddLine, RiDeleteBinLine
} from 'react-icons/ri';
import toast from 'react-hot-toast';

const STATES = ['Tamil Nadu', 'Kerala', 'Karnataka (Bangalore)'];
const WAREHOUSES = {
    'Tamil Nadu': ['Coimbatore HO', 'Chennai Branch', 'Madurai Branch'],
    'Kerala': ['Kochi Branch', 'Trivandrum Branch', 'Calicut Branch'],
    'Karnataka (Bangalore)': ['Bangalore Main', 'Mysore Branch'],
};

const MOCK_INWARDS = [
    { id: 'SI-001', from: 'Karnataka (Bangalore)', to: 'Tamil Nadu', warehouse: 'Coimbatore HO', date: '2024-12-01', items: [{ name: 'Crown Assembly', qty: 5 }, { name: 'Crystal Sapphire', qty: 10 }], status: 'Received', invoiceNo: 'INV-S-2024-001' },
    { id: 'SI-002', from: 'Kerala', to: 'Tamil Nadu', warehouse: 'Chennai Branch', date: '2024-12-05', items: [{ name: 'Mainspring', qty: 20 }], status: 'In Transit', invoiceNo: 'INV-S-2024-002' },
    { id: 'SI-003', from: 'Tamil Nadu', to: 'Kerala', warehouse: 'Kochi Branch', date: '2024-12-10', items: [{ name: 'Gasket Set', qty: 15 }, { name: 'Case Back', qty: 8 }], status: 'Pending', invoiceNo: 'INV-S-2024-003' },
];

export function SaleSpareInward() {
    const [searchQ, setSearchQ] = useState('');
    const [selectedRecord, setSelectedRecord] = useState(null);

    const filtered = MOCK_INWARDS.filter(r =>
        !searchQ || r.id.toLowerCase().includes(searchQ.toLowerCase()) ||
        r.from.toLowerCase().includes(searchQ.toLowerCase()) ||
        r.to.toLowerCase().includes(searchQ.toLowerCase()) ||
        r.invoiceNo.toLowerCase().includes(searchQ.toLowerCase())
    );

    const statusColor = (s) => {
        if (s === 'Received') return { bg: '#dcfce7', color: '#166534' };
        if (s === 'In Transit') return { bg: '#dbeafe', color: '#1e40af' };
        return { bg: '#fef3c7', color: '#92400e' };
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Sale — Spare Inward</h1>
                    <p className="page-subtitle">Track spare parts received from other states (Tamil Nadu, Kerala, Karnataka)</p>
                </div>
            </div>

            {/* Search */}
            <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <RiSearchLine style={{ color: 'var(--text-secondary)' }} />
                <input className="form-input" style={{ border: 'none', boxShadow: 'none', fontSize: '0.85rem' }}
                    placeholder="Search by ID, state, or invoice…" value={searchQ} onChange={e => setSearchQ(e.target.value)} />
            </div>

            {/* Inward Records Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead>
                        <tr style={{ background: 'var(--surface-2)', borderBottom: '2px solid var(--border)' }}>
                            {['Inward ID', 'From State', 'To State', 'Warehouse', 'Date', 'Invoice No', 'Items', 'Status', 'Action'].map(h => (
                                <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontWeight: 700, fontSize: '0.74rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(r => {
                            const sc = statusColor(r.status);
                            return (
                                <tr key={r.id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.15s' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    <td style={{ padding: '12px 14px', fontWeight: 700, color: 'var(--primary)' }}>{r.id}</td>
                                    <td style={{ padding: '12px 14px' }}>{r.from}</td>
                                    <td style={{ padding: '12px 14px' }}>{r.to}</td>
                                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{r.warehouse}</td>
                                    <td style={{ padding: '12px 14px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{r.date}</td>
                                    <td style={{ padding: '12px 14px', fontFamily: 'monospace', fontSize: '0.76rem' }}>{r.invoiceNo}</td>
                                    <td style={{ padding: '12px 14px' }}>
                                        {r.items.map((it, i) => (
                                            <div key={i} style={{ fontSize: '0.76rem' }}>{it.name} × {it.qty}</div>
                                        ))}
                                    </td>
                                    <td style={{ padding: '12px 14px' }}>
                                        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700, background: sc.bg, color: sc.color }}>
                                            {r.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px 14px' }}>
                                        {r.status === 'Pending' && (
                                            <button className="btn btn-success btn-sm" onClick={() => toast.success(`${r.id} marked as Received!`)}>
                                                <RiCheckboxCircleLine /> Receive
                                            </button>
                                        )}
                                        {r.status === 'In Transit' && (
                                            <span style={{ fontSize: '0.74rem', color: '#1e40af', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <RiTimeLine /> In Transit
                                            </span>
                                        )}
                                        {r.status === 'Received' && (
                                            <span style={{ fontSize: '0.74rem', color: '#166534' }}>✅ Done</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function SaleSpareTransfer() {
    const [fromState, setFromState] = useState('');
    const [toState, setToState] = useState('');
    const [fromWarehouse, setFromWarehouse] = useState('');
    const [toWarehouse, setToWarehouse] = useState('');
    const [items, setItems] = useState([{ spareId: '', qty: 1 }]);
    const [notes, setNotes] = useState('');
    const [transfers, setTransfers] = useState([
        { id: 'ST-001', from: 'Tamil Nadu — Coimbatore HO', to: 'Kerala — Kochi Branch', date: '2024-12-08', items: [{ name: 'Mainspring', qty: 10 }], status: 'Dispatched' },
        { id: 'ST-002', from: 'Karnataka (Bangalore) — Bangalore Main', to: 'Tamil Nadu — Chennai Branch', date: '2024-12-12', items: [{ name: 'Crystal Sapphire', qty: 5 }, { name: 'Crown Assembly', qty: 3 }], status: 'Pending' },
    ]);

    const handleSubmit = () => {
        if (!fromState || !toState || !fromWarehouse || !toWarehouse) {
            toast.error('Please select both source and destination states/warehouses');
            return;
        }
        if (fromState === toState && fromWarehouse === toWarehouse) {
            toast.error('Source and destination must be different');
            return;
        }
        const validItems = items.filter(i => i.spareId && i.qty > 0);
        if (validItems.length === 0) {
            toast.error('Add at least one spare part');
            return;
        }
        const newTransfer = {
            id: `ST-${String(transfers.length + 1).padStart(3, '0')}`,
            from: `${fromState} — ${fromWarehouse}`,
            to: `${toState} — ${toWarehouse}`,
            date: new Date().toISOString().split('T')[0],
            items: validItems.map(i => {
                const spare = mockSpares.find(s => s.id === i.spareId);
                return { name: spare?.name || i.spareId, qty: Number(i.qty) };
            }),
            status: 'Pending',
        };
        setTransfers(t => [newTransfer, ...t]);
        setItems([{ spareId: '', qty: 1 }]);
        setNotes('');
        toast.success(`Transfer ${newTransfer.id} created: ${fromState} → ${toState}`);
    };

    const statusColor = (s) => {
        if (s === 'Dispatched') return { bg: '#dbeafe', color: '#1e40af' };
        if (s === 'Delivered') return { bg: '#dcfce7', color: '#166534' };
        return { bg: '#fef3c7', color: '#92400e' };
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Sale — Spare Transfer</h1>
                    <p className="page-subtitle">Transfer spare parts between states — Tamil Nadu, Kerala, Karnataka (Bangalore)</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
                {/* Left: Create Transfer */}
                <div className="card">
                    <div className="card-header">
                        <div className="card-title"><RiTruckLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#3b82f6' }} />New Spare Transfer (Sale)</div>
                    </div>

                    {/* From */}
                    <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 10, color: '#ef4444' }}>📤 From (Source)</div>
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">State</label>
                                <select className="form-select" value={fromState} onChange={e => { setFromState(e.target.value); setFromWarehouse(''); }}>
                                    <option value="">Select state</option>
                                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Warehouse / Branch</label>
                                <select className="form-select" value={fromWarehouse} onChange={e => setFromWarehouse(e.target.value)} disabled={!fromState}>
                                    <option value="">Select warehouse</option>
                                    {(WAREHOUSES[fromState] || []).map(w => <option key={w} value={w}>{w}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Arrow */}
                    <div style={{ textAlign: 'center', margin: '-8px 0', fontSize: '1.2rem', color: 'var(--primary)' }}>
                        <RiArrowRightLine style={{ transform: 'rotate(90deg)' }} />
                    </div>

                    {/* To */}
                    <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 10, color: '#22c55e' }}>📥 To (Destination)</div>
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">State</label>
                                <select className="form-select" value={toState} onChange={e => { setToState(e.target.value); setToWarehouse(''); }}>
                                    <option value="">Select state</option>
                                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Warehouse / Branch</label>
                                <select className="form-select" value={toWarehouse} onChange={e => setToWarehouse(e.target.value)} disabled={!toState}>
                                    <option value="">Select warehouse</option>
                                    {(WAREHOUSES[toState] || []).map(w => <option key={w} value={w}>{w}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Spare Items */}
                    <div style={{ marginBottom: 16 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 10 }}>Spare Parts</div>
                        {items.map((item, i) => (
                            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
                                <select className="form-select" style={{ flex: 2 }} value={item.spareId}
                                    onChange={e => { const u = [...items]; u[i].spareId = e.target.value; setItems(u); }}>
                                    <option value="">Select spare part</option>
                                    {mockSpares.map(s => <option key={s.id} value={s.id}>{s.name} (Stock: {s.stock})</option>)}
                                </select>
                                <input type="number" className="form-input" style={{ flex: 1 }} placeholder="Qty" min={1}
                                    value={item.qty} onChange={e => { const u = [...items]; u[i].qty = e.target.value; setItems(u); }} />
                                {items.length > 1 && (
                                    <button className="btn btn-ghost btn-sm" onClick={() => setItems(items.filter((_, idx) => idx !== i))}>
                                        <RiDeleteBinLine style={{ color: '#ef4444' }} />
                                    </button>
                                )}
                            </div>
                        ))}
                        <button className="btn btn-ghost btn-sm" onClick={() => setItems([...items, { spareId: '', qty: 1 }])}>
                            <RiAddLine /> Add Spare Part
                        </button>
                    </div>

                    {/* Notes */}
                    <div className="form-group">
                        <label className="form-label">Transfer Notes</label>
                        <textarea className="form-textarea" rows={2} placeholder="Additional notes for this sale transfer…"
                            value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>

                    <button className="btn btn-primary" onClick={handleSubmit}>
                        <RiTruckLine /> Create Sale Transfer
                    </button>
                </div>

                {/* Right: Recent Transfers */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.88rem' }}>
                        <RiFileTextLine style={{ verticalAlign: 'middle', marginRight: 6 }} /> Recent Sale Transfers
                    </div>
                    {transfers.map(t => {
                        const sc = statusColor(t.status);
                        return (
                            <div key={t.id} style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--primary)' }}>{t.id}</span>
                                    <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, background: sc.bg, color: sc.color }}>
                                        {t.status}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.78rem', marginBottom: 4 }}>
                                    <strong>From:</strong> {t.from}
                                </div>
                                <div style={{ fontSize: '0.78rem', marginBottom: 4 }}>
                                    <strong>To:</strong> {t.to}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                                    Date: {t.date}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                    Items: {t.items.map(i => `${i.name} ×${i.qty}`).join(', ')}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
