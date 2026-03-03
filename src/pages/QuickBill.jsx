import { useState } from 'react';
import { mockSpares, mockCustomers, BRANDS } from '../services/mockData';
import { RiAddLine, RiDeleteBinLine, RiPrinterLine, RiDownloadLine, RiReceiptLine, RiSearchLine, RiUser3Line } from 'react-icons/ri';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const GST_RATES = [0, 5, 12, 18, 28];
const PAYMENT_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer'];

const initItem = { description: '', qty: 1, rate: 0, gstRate: 18, spareId: '' };

let invoiceCounter = 1;

export default function QuickBill() {
    const [items, setItems] = useState([{ ...initItem }]);
    const [customer, setCustomer] = useState({ name: '', phone: '', type: 'Walk-in' });
    const [isGuest, setIsGuest] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState('');
    const [paymentMode, setPaymentMode] = useState('Cash');
    const [invoiceNo] = useState(`QB/${format(new Date(), 'yyyyMM')}/${String(invoiceCounter++).padStart(3, '0')}`);
    const [invoiceDate] = useState(format(new Date(), 'dd MMM yyyy'));
    const [notifySMS, setNotifySMS] = useState(false);
    const [notifyEmail, setNotifyEmail] = useState(false);
    const [customerResults, setCustomerResults] = useState([]);
    const [submitted, setSubmitted] = useState(false);

    const setItem = (i, k, v) => setItems(items => { const a = [...items]; a[i] = { ...a[i], [k]: v }; return a; });
    const addItem = () => setItems(i => [...i, { ...initItem }]);
    const removeItem = (i) => setItems(a => a.filter((_, j) => j !== i));

    const fillFromSpare = (i, spare) => {
        setItems(items => {
            const a = [...items];
            a[i] = { ...a[i], description: spare.name, rate: spare.rate, gstRate: spare.gstRate, spareId: spare.id };
            return a;
        });
    };

    const searchCustomers = (q) => {
        setCustomer(c => ({ ...c, phone: q }));
        if (q.length > 2) setCustomerResults(mockCustomers.filter(c => c.phone.includes(q) || c.name.toLowerCase().includes(q.toLowerCase())));
        else setCustomerResults([]);
    };

    const selectCustomer = (c) => {
        setCustomer({ name: c.name, phone: c.phone, type: c.type });
        setCustomerResults([]);
    };

    const handleGuestToggle = (checked) => {
        setIsGuest(checked);
        if (checked) {
            setCustomer({ name: 'Guest', phone: '', type: 'Walk-in' });
            setCustomerResults([]);
        } else {
            setCustomer({ name: '', phone: '', type: 'Walk-in' });
        }
    };

    // Filter spares by selected brand
    const filteredSpares = selectedBrand
        ? mockSpares.filter(s => s.brand === selectedBrand)
        : mockSpares;

    // Calculations
    const lineItems = items.map(item => {
        const base = item.qty * item.rate;
        const gst = Math.round(base * item.gstRate / 100);
        return { ...item, base, gst, total: base + gst };
    });
    const subTotal = lineItems.reduce((s, i) => s + i.base, 0);
    const totalGST = lineItems.reduce((s, i) => s + i.gst, 0);
    const grandTotal = subTotal + totalGST;

    const handlePrint = () => {
        toast.success('Invoice sent to printer!');
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: 16 }}>🧾</div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>Quick Bill Generated!</h2>
                <div style={{ background: 'var(--primary-50)', color: 'var(--primary)', fontWeight: 800, fontSize: '1.1rem', borderRadius: 10, padding: '12px 24px', display: 'inline-block', margin: '8px 0 20px' }}>{invoiceNo}</div>
                <div style={{ color: 'var(--text-secondary)', marginBottom: 28, fontSize: '0.88rem' }}>Total: ₹{grandTotal.toLocaleString('en-IN')}</div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                    <button className="btn btn-primary" onClick={() => { setItems([{ ...initItem }]); setCustomer({ name: '', phone: '', type: 'Walk-in' }); setIsGuest(false); setSelectedBrand(''); setSubmitted(false); }}>New Bill</button>
                    <button className="btn btn-ghost" onClick={() => toast.success('Downloaded as PDF!')}>Download PDF</button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiReceiptLine style={{ verticalAlign: 'middle', marginRight: 8 }} />Quick Bill</h1>
                    <p className="page-subtitle">Fast invoice for walk-in services &amp; spare sales</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <span style={{ background: 'var(--primary-50)', color: 'var(--primary)', fontWeight: 700, fontSize: '0.8rem', padding: '6px 14px', borderRadius: 8 }}>#{invoiceNo}</span>
                    <span style={{ background: 'var(--surface-2)', color: 'var(--text-secondary)', fontSize: '0.8rem', padding: '6px 14px', borderRadius: 8 }}>{invoiceDate}</span>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
                <div>
                    {/* Customer */}
                    <div className="card" style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <div className="card-title">Customer Details</div>
                            {/* Guest Toggle */}
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
                                <div style={{
                                    width: 36, height: 20, borderRadius: 10, position: 'relative', transition: 'background 0.2s',
                                    background: isGuest ? 'var(--primary)' : 'var(--border)'
                                }} onClick={() => handleGuestToggle(!isGuest)}>
                                    <div style={{
                                        position: 'absolute', top: 2, left: isGuest ? 18 : 2, width: 16, height: 16,
                                        borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                                    }} />
                                </div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: isGuest ? 'var(--primary)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <RiUser3Line size={14} /> Guest
                                </span>
                            </label>
                        </div>

                        {isGuest ? (
                            <div style={{ background: 'var(--primary-50)', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                                <RiUser3Line style={{ color: 'var(--primary)', fontSize: '1.4rem' }} />
                                <div>
                                    <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>Guest Customer</div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.76rem' }}>No customer record — walk-in only</div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <label className="form-label">Phone / Name</label>
                                    <div className="search-input-wrap">
                                        <RiSearchLine className="search-icon" />
                                        <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search existing customer…"
                                            value={customer.phone} onChange={e => searchCustomers(e.target.value)} />
                                    </div>
                                    {customerResults.length > 0 && (
                                        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, boxShadow: 'var(--shadow)', zIndex: 10 }}>
                                            {customerResults.map(c => (
                                                <div key={c.id} onClick={() => selectCustomer(c)}
                                                    style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-light)' }}
                                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.name}</div>
                                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{c.phone} • {c.type}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Customer Name</label>
                                    <input className="form-input" placeholder="Or enter manually" value={customer.name} onChange={e => setCustomer(c => ({ ...c, name: e.target.value }))} />
                                </div>
                            </div>
                        )}

                        {/* Select Brand */}
                        <div className="form-group" style={{ marginTop: 14, marginBottom: 0 }}>
                            <label className="form-label">Select Brand <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(filters spare catalogue)</span></label>
                            <select className="form-select" value={selectedBrand} onChange={e => { setSelectedBrand(e.target.value); setItems(items => items.map(i => ({ ...initItem }))); }}>
                                <option value="">— All Brands —</option>
                                {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="card">
                        <div className="card-header" style={{ marginBottom: 14 }}>
                            <div className="card-title">Bill Items</div>
                            <button className="btn btn-secondary btn-sm" onClick={addItem}><RiAddLine /> Add Item</button>
                        </div>
                        {selectedBrand && (
                            <div style={{ marginBottom: 10, padding: '6px 12px', background: 'var(--primary-50)', borderRadius: 6, fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                🏷️ Showing spares for: <strong>{selectedBrand}</strong>
                                {filteredSpares.length === 0 && <span style={{ color: 'var(--danger)', fontWeight: 400 }}> — No spares found</span>}
                            </div>
                        )}
                        <table className="table" style={{ marginBottom: 0 }}>
                            <thead>
                                <tr>
                                    <th>Description</th>
                                    <th style={{ width: 70 }}>Qty</th>
                                    <th style={{ width: 100 }}>Rate (₹)</th>
                                    <th style={{ width: 80 }}>GST %</th>
                                    <th style={{ width: 100, textAlign: 'right' }}>Total</th>
                                    <th style={{ width: 40 }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {lineItems.map((item, i) => (
                                    <tr key={i}>
                                        <td>
                                            <input className="form-input" placeholder="Service or spare part…" value={item.description} onChange={e => setItem(i, 'description', e.target.value)} />
                                            <select className="form-select" style={{ marginTop: 4, fontSize: '0.74rem' }} value={item.spareId}
                                                onChange={e => { const sp = filteredSpares.find(s => s.id === e.target.value); if (sp) fillFromSpare(i, sp); }}>
                                                <option value="">— Pick from spare catalogue{selectedBrand ? ` (${selectedBrand})` : ''} —</option>
                                                {filteredSpares.map(s => <option key={s.id} value={s.id}>{s.name} (₹{s.rate})</option>)}
                                            </select>
                                        </td>
                                        <td><input type="number" className="form-input" min={1} value={item.qty} onChange={e => setItem(i, 'qty', Number(e.target.value))} /></td>
                                        <td><input type="number" className="form-input" min={0} value={item.rate} onChange={e => setItem(i, 'rate', Number(e.target.value))} /></td>
                                        <td>
                                            <select className="form-select" value={item.gstRate} onChange={e => setItem(i, 'gstRate', Number(e.target.value))}>
                                                {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
                                            </select>
                                        </td>
                                        <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{item.total.toLocaleString('en-IN')}</td>
                                        <td>
                                            {items.length > 1 && <button className="btn btn-ghost btn-sm" onClick={() => removeItem(i)}><RiDeleteBinLine style={{ color: 'var(--danger)' }} /></button>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right: Summary */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 14 }}>Bill Summary</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[['Subtotal', `₹${subTotal.toLocaleString('en-IN')}`], ['GST', `₹${totalGST.toLocaleString('en-IN')}`]].map(([k, v]) => (
                                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                                    <span>{k}</span><span>{v}</span>
                                </div>
                            ))}
                            <div style={{ borderTop: '2px solid var(--border)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>
                                <span>TOTAL</span><span>₹{grandTotal.toLocaleString('en-IN')}</span>
                            </div>
                        </div>

                        {/* Payment Mode — Radio Buttons */}
                        <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
                            <label className="form-label">Payment Mode</label>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                                {PAYMENT_MODES.map(m => (
                                    <label key={m} style={{
                                        display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                                        padding: '9px 14px', borderRadius: 8, border: `2px solid ${paymentMode === m ? 'var(--primary)' : 'var(--border)'}`,
                                        background: paymentMode === m ? 'var(--primary-50)' : 'var(--surface)',
                                        transition: 'all 0.15s'
                                    }}>
                                        <input
                                            type="radio"
                                            name="paymentMode"
                                            value={m}
                                            checked={paymentMode === m}
                                            onChange={() => setPaymentMode(m)}
                                            style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
                                        />
                                        <span style={{ fontSize: '0.86rem', fontWeight: paymentMode === m ? 700 : 500, color: paymentMode === m ? 'var(--primary)' : 'var(--text-main)' }}>
                                            {m === 'Cash' && '💵 '}
                                            {m === 'UPI' && '📱 '}
                                            {m === 'Card' && '💳 '}
                                            {m === 'Bank Transfer' && '🏦 '}
                                            {m}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 12 }}>Notifications</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer', fontSize: '0.84rem' }}>
                                <input type="checkbox" checked={notifySMS} onChange={e => setNotifySMS(e.target.checked)} />
                                Send SMS to customer
                            </label>
                            <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer', fontSize: '0.84rem' }}>
                                <input type="checkbox" checked={notifyEmail} onChange={e => setNotifyEmail(e.target.checked)} />
                                Send Email with PDF
                            </label>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <button className="btn btn-primary w-full" onClick={handlePrint} disabled={!items[0]?.description}>
                            <RiPrinterLine /> Generate &amp; Print Invoice
                        </button>
                        <button className="btn btn-ghost w-full" onClick={() => toast.success('Invoice downloaded!')} disabled={!items[0]?.description}>
                            <RiDownloadLine /> Download PDF
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
