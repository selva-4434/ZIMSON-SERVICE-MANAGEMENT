import { useState } from 'react';
import { mockCustomers, CUSTOMER_CATEGORIES, REGIONS } from '../services/mockData';
import { RiAddLine, RiSearchLine, RiUser3Line, RiCloseLine, RiEditLine, RiMapPinLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const initForm = {
    name: '', phone: '', email: '', type: 'B2C', category: 'Regular',
    region: '', gstin: '', notes: '',
    addresses: [{ type: 'Billing', line1: '', line2: '', city: '', state: '', pin: '' }],
};

export default function CustomerManagement() {
    const [customers, setCustomers] = useState(mockCustomers);
    const [search, setSearch] = useState('');
    const [filterCat, setFilterCat] = useState('All');
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState({ ...initForm });

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const filtered = customers.filter(c => {
        const q = search.toLowerCase();
        const matchQ = !q || c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email.toLowerCase().includes(q);
        const matchCat = filterCat === 'All' || c.category === filterCat;
        return matchQ && matchCat;
    });

    const openAdd = () => { setEditId(null); setForm({ ...initForm, addresses: [{ type: 'Billing', line1: '', line2: '', city: '', state: '', pin: '' }] }); setModal(true); };
    const openEdit = (c) => {
        setEditId(c.id);
        setForm({ name: c.name, phone: c.phone, email: c.email, type: c.type, category: c.category, region: c.region || '', gstin: c.gstin || '', notes: c.notes || '', addresses: c.addresses || [{ type: 'Billing', line1: '', city: '', pin: '' }] });
        setModal(true);
    };

    const save = () => {
        if (!form.name || !form.phone) { toast.error('Name and phone are required'); return; }
        if (customers.find(c => c.phone === form.phone && c.id !== editId)) { toast.error('Phone number already registered!'); return; }
        if (editId) {
            setCustomers(cs => cs.map(c => c.id === editId ? { ...c, ...form } : c));
            toast.success('Customer updated!');
        } else {
            const newCustomer = { id: `C${Date.now()}`, customerId: `ZC-2024-${String(customers.length + 1).padStart(3, '0')}`, ...form };
            setCustomers(cs => [newCustomer, ...cs]);
            toast.success('Customer added!');
        }
        setModal(false);
    };

    const setAddr = (i, k, v) => setForm(f => {
        const addrs = [...f.addresses];
        addrs[i] = { ...addrs[i], [k]: v };
        return { ...f, addresses: addrs };
    });

    const addAddress = () => setForm(f => ({ ...f, addresses: [...f.addresses, { type: 'Shipping', line1: '', city: '', pin: '' }] }));

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Customer Management</h1>
                    <p className="page-subtitle">{customers.length} customers registered</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Customer</button>
            </div>

            {/* Filters */}
            <div className="filter-bar">
                <div className="search-input-wrap">
                    <RiSearchLine className="search-icon" />
                    <input className="form-input" style={{ paddingLeft: 36, minWidth: 280 }} placeholder="Search name, phone, email…"
                        value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="form-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                    <option>All</option>
                    {CUSTOMER_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <span style={{ marginLeft: 'auto', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{filtered.length} results</span>
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Customer ID</th>
                            <th>Name</th>
                            <th>Phone / Email</th>
                            <th>Type</th>
                            <th>Category</th>
                            <th>Region</th>
                            <th>GSTIN</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(c => (
                            <tr key={c.id}>
                                <td><span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{c.customerId}</span></td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                                    {c.addresses?.[0]?.city && <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{c.addresses[0].city}</div>}
                                </td>
                                <td>
                                    <div style={{ fontSize: '0.83rem' }}>{c.phone}</div>
                                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{c.email}</div>
                                </td>
                                <td><span className={`badge ${c.type === 'B2B' ? 'badge-ho' : 'badge-new'}`}>{c.type}</span></td>
                                <td><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{c.category}</span></td>
                                <td>{c.region}</td>
                                <td><span style={{ fontFamily: 'monospace', fontSize: '0.74rem' }}>{c.gstin || '—'}</span></td>
                                <td>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button className="btn btn-sm btn-ghost" onClick={() => openEdit(c)}><RiEditLine /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title"><RiUser3Line style={{ verticalAlign: 'middle', marginRight: 6 }} />{editId ? 'Edit' : 'Add'} Customer</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label">Full Name *</label>
                                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Customer full name" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone *</label>
                                <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="10-digit mobile" maxLength={10} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Customer Type</label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {['B2C', 'B2B'].map(t => (
                                        <button key={t} type="button" className={`btn btn-sm ${form.type === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => set('type', t)}>{t}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                                    {CUSTOMER_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Region</label>
                                <select className="form-select" value={form.region} onChange={e => set('region', e.target.value)}>
                                    <option value="">Select region</option>
                                    {REGIONS.map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                            {form.type === 'B2B' && (
                                <div className="form-group">
                                    <label className="form-label">GSTIN</label>
                                    <input className="form-input" value={form.gstin} onChange={e => set('gstin', e.target.value)} placeholder="15-digit GSTIN" maxLength={15} />
                                </div>
                            )}
                        </div>

                        {/* Addresses */}
                        <div style={{ marginTop: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}><RiMapPinLine style={{ verticalAlign: 'middle', marginRight: 4 }} />Addresses</div>
                                <button className="btn btn-sm btn-outline" onClick={addAddress}><RiAddLine /> Add Address</button>
                            </div>
                            {form.addresses.map((addr, i) => (
                                <div key={i} style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '12px 14px', marginBottom: 10 }}>
                                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                        {['Billing', 'Shipping'].map(t => (
                                            <button key={t} type="button" className={`btn btn-sm ${addr.type === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setAddr(i, 'type', t)}>{t}</button>
                                        ))}
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                        <input className="form-input" style={{ gridColumn: '1/-1' }} placeholder="Address Line 1" value={addr.line1} onChange={e => setAddr(i, 'line1', e.target.value)} />
                                        <input className="form-input" placeholder="City" value={addr.city || ''} onChange={e => setAddr(i, 'city', e.target.value)} />
                                        <input className="form-input" placeholder="PIN Code" value={addr.pin || ''} onChange={e => setAddr(i, 'pin', e.target.value)} maxLength={6} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={save}>{editId ? 'Update Customer' : 'Add Customer'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
