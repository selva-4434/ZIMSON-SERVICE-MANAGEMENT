import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockDaybook, mockVendors } from '../../services/mockData';
import { RiBankLine, RiAddLine, RiCloseLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TABS = ['Daybook', 'Vendor Ledger', 'Vendor Payout', 'Expenses'];
const EXPENSE_CATEGORIES = ['Rent', 'Salary', 'Utilities', 'Transportation', 'Purchase', 'Operational', 'Other'];

export default function Accounts() {
    const { tab } = useParams();
    const navigate = useNavigate();
    const activeTab = TABS.find(t => t.toLowerCase().replace(' ', '-') === tab) || 'Daybook';

    const [daybook, setDaybook] = useState(mockDaybook);
    const [modal, setModal] = useState(false);
    const [entryForm, setEntryForm] = useState({ date: format(new Date(), 'yyyy-MM-dd'), type: 'Income', category: 'Service', description: '', amount: '', mode: 'Cash' });
    const [payoutId, setPayoutId] = useState(null);
    const [payoutAmount, setPayoutAmount] = useState('');

    const setEF = (k, v) => setEntryForm(f => ({ ...f, [k]: v }));

    const totalIncome = daybook.filter(e => e.type === 'Income').reduce((s, e) => s + e.amount, 0);
    const totalExpense = daybook.filter(e => e.type === 'Expense').reduce((s, e) => s + e.amount, 0);
    const balance = totalIncome - totalExpense;

    const addEntry = () => {
        if (!entryForm.description || !entryForm.amount) { toast.error('Fill description and amount'); return; }
        setDaybook(d => [{ id: `DB${Date.now()}`, ...entryForm, amount: Number(entryForm.amount) }, ...d]);
        setModal(false);
        toast.success('Entry added!');
    };

    const handlePayout = (vendorId) => {
        if (!payoutAmount) { toast.error('Enter payout amount'); return; }
        toast.success(`₹${Number(payoutAmount).toLocaleString('en-IN')} paid to ${mockVendors.find(v => v.id === vendorId)?.name}!`);
        setPayoutId(null); setPayoutAmount('');
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiBankLine style={{ verticalAlign: 'middle', marginRight: 8 }} />Accounts</h1>
                    <p className="page-subtitle">Cash & bank management, daybook, vendor ledger</p>
                </div>
                {activeTab === 'Daybook' && (
                    <button className="btn btn-primary" onClick={() => setModal(true)}><RiAddLine /> Add Entry</button>
                )}
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: 20 }}>
                {TABS.map(t => (
                    <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`}
                        onClick={() => navigate(`/accounts/${t.toLowerCase().replace(' ', '-')}`)}>
                        {t}
                    </button>
                ))}
            </div>

            {/* Daybook */}
            {activeTab === 'Daybook' && (
                <>
                    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 20 }}>
                        {[
                            { label: 'Total Income', value: `₹${totalIncome.toLocaleString('en-IN')}`, color: '#16a34a', bg: '#f0fdf4' },
                            { label: 'Total Expense', value: `₹${totalExpense.toLocaleString('en-IN')}`, color: '#dc2626', bg: '#fef2f2' },
                            { label: 'Net Balance', value: `₹${balance.toLocaleString('en-IN')}`, color: balance >= 0 ? '#1A3C6E' : '#dc2626', bg: '#eef2fa' },
                        ].map(s => (
                            <div className="stat-card" key={s.label}>
                                <div>
                                    <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                                    <div className="stat-label">{s.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="table-wrapper">
                        <table className="table">
                            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Mode</th><th style={{ textAlign: 'right' }}>Amount (₹)</th></tr></thead>
                            <tbody>
                                {daybook.map(e => (
                                    <tr key={e.id}>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{e.date}</td>
                                        <td><span className={`badge ${e.type === 'Income' ? 'badge-completed' : 'badge-rejected'}`}>{e.type}</span></td>
                                        <td style={{ fontSize: '0.82rem' }}>{e.category}</td>
                                        <td style={{ fontWeight: 600 }}>{e.description}</td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{e.mode}</td>
                                        <td style={{ textAlign: 'right', fontWeight: 700, color: e.type === 'Income' ? 'var(--success)' : 'var(--danger)' }}>
                                            {e.type === 'Income' ? '+' : '-'}₹{e.amount.toLocaleString('en-IN')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Vendor Ledger */}
            {activeTab === 'Vendor Ledger' && (
                <div className="table-wrapper">
                    <table className="table">
                        <thead><tr><th>Vendor</th><th>Category</th><th>Payment Terms</th><th>Contact</th><th style={{ textAlign: 'right' }}>Outstanding (₹)</th></tr></thead>
                        <tbody>
                            {mockVendors.map(v => (
                                <tr key={v.id}>
                                    <td><div style={{ fontWeight: 600 }}>{v.name}</div><div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{v.code} • {v.city}</div></td>
                                    <td>{v.category}</td>
                                    <td>{v.paymentTerms}</td>
                                    <td><div>{v.contact}</div><div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{v.phone}</div></td>
                                    <td style={{ textAlign: 'right', fontWeight: 700, color: v.balance > 0 ? 'var(--danger)' : 'var(--success)' }}>₹{v.balance.toLocaleString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Vendor Payout */}
            {activeTab === 'Vendor Payout' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {mockVendors.map(v => (
                        <div key={v.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontWeight: 700 }}>{v.name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Outstanding: <strong style={{ color: 'var(--danger)' }}>₹{v.balance.toLocaleString('en-IN')}</strong> • {v.paymentTerms}</div>
                            </div>
                            {payoutId === v.id ? (
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    <input type="number" className="form-input" style={{ width: 140 }} placeholder="Amount" value={payoutAmount} onChange={e => setPayoutAmount(e.target.value)} />
                                    <button className="btn btn-primary btn-sm" onClick={() => handlePayout(v.id)}>Pay</button>
                                    <button className="btn btn-ghost btn-sm" onClick={() => setPayoutId(null)}><RiCloseLine /></button>
                                </div>
                            ) : (
                                <button className="btn btn-secondary btn-sm" onClick={() => setPayoutId(v.id)}>Make Payment</button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Expenses */}
            {activeTab === 'Expenses' && (
                <>
                    <button className="btn btn-primary btn-sm" style={{ marginBottom: 14 }} onClick={() => { setEntryForm(f => ({ ...f, type: 'Expense' })); setModal(true); }}><RiAddLine /> Add Expense</button>
                    <div className="table-wrapper">
                        <table className="table">
                            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Mode</th><th style={{ textAlign: 'right' }}>Amount (₹)</th></tr></thead>
                            <tbody>
                                {daybook.filter(e => e.type === 'Expense').map(e => (
                                    <tr key={e.id}>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{e.date}</td>
                                        <td style={{ fontSize: '0.82rem' }}>{e.category}</td>
                                        <td>{e.description}</td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{e.mode}</td>
                                        <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--danger)' }}>₹{e.amount.toLocaleString('en-IN')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Add Entry Modal */}
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">Add Daybook Entry</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input type="date" className="form-input" value={entryForm.date} onChange={e => setEF('date', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Type</label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {['Income', 'Expense'].map(t => (
                                        <button key={t} type="button" className={`btn btn-sm ${entryForm.type === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setEF('type', t)}>{t}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select className="form-select" value={entryForm.category} onChange={e => setEF('category', e.target.value)}>
                                    {(entryForm.type === 'Expense' ? EXPENSE_CATEGORIES : ['Service', 'Quick Bill', 'Other']).map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Mode</label>
                                <select className="form-select" value={entryForm.mode} onChange={e => setEF('mode', e.target.value)}>
                                    {['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'].map(m => <option key={m}>{m}</option>)}
                                </select>
                            </div>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label">Description *</label>
                                <input className="form-input" value={entryForm.description} onChange={e => setEF('description', e.target.value)} placeholder="Entry description" />
                            </div>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label">Amount (₹) *</label>
                                <input type="number" className="form-input" value={entryForm.amount} onChange={e => setEF('amount', e.target.value)} min={0} placeholder="0.00" />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={addEntry}>Add Entry</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
