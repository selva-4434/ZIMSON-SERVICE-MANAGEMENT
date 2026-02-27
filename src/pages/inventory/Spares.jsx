import { useState } from 'react';
import { mockSpares, mockVendors, SPARE_CATEGORIES, BRANDS } from '../../services/mockData';
import { RiAddLine, RiSearchLine, RiFilterLine, RiDownloadLine, RiDeleteBinLine, RiEditLine, RiCloseLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const initForm = { name: '', sku: '', brand: '', category: 'Battery', rate: '', stock: '', minStock: '', unit: 'Pcs', vendor: '', hsn: '', gstRate: 18 };

export default function Spares() {
    const [spares, setSpares] = useState(mockSpares);
    const [search, setSearch] = useState('');
    const [filterCat, setFilterCat] = useState('All');
    const [filterBrand, setFilterBrand] = useState('All');
    const [selected, setSelected] = useState([]);
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState({ ...initForm });

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const filtered = spares.filter(s => {
        const q = search.toLowerCase();
        const matchQ = !q || s.name.toLowerCase().includes(q) || s.sku.toLowerCase().includes(q);
        const matchCat = filterCat === 'All' || s.category === filterCat;
        const matchBrand = filterBrand === 'All' || s.brand === filterBrand;
        return matchQ && matchCat && matchBrand;
    });

    const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
    const toggleAll = () => setSelected(filtered.map(s => s.id).length === selected.length ? [] : filtered.map(s => s.id));

    const openAdd = () => { setEditId(null); setForm({ ...initForm }); setModal(true); };
    const openEdit = (s) => { setEditId(s.id); setForm({ name: s.name, sku: s.sku, brand: s.brand || '', category: s.category, rate: s.rate, stock: s.stock, minStock: s.minStock, unit: s.unit, vendor: s.vendor, hsn: s.hsn || '', gstRate: s.gstRate }); setModal(true); };

    const save = () => {
        if (!form.name || !form.sku) { toast.error('Name and SKU are required'); return; }
        if (spares.find(s => s.sku === form.sku && s.id !== editId)) { toast.error('SKU already exists!'); return; }
        if (editId) {
            setSpares(ss => ss.map(s => s.id === editId ? { ...s, ...form, rate: Number(form.rate), stock: Number(form.stock), minStock: Number(form.minStock) } : s));
            toast.success('Spare updated!');
        } else {
            setSpares(ss => [{ id: `SP${Date.now()}`, ...form, rate: Number(form.rate), stock: Number(form.stock), minStock: Number(form.minStock) }, ...ss]);
            toast.success('Spare added!');
        }
        setModal(false);
    };

    const deleteSelected = () => {
        setSpares(ss => ss.filter(s => !selected.includes(s.id)));
        setSelected([]);
        toast.success(`${selected.length} spare(s) deleted`);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Spare Parts</h1>
                    <p className="page-subtitle">{spares.length} part types • {spares.filter(s => s.stock <= s.minStock).length} low stock</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => toast.success('Bulk import UI — select CSV file')}><RiDownloadLine /> Bulk Import</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => toast.success('Exported to Excel!')}><RiDownloadLine /> Export</button>
                    <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add Spare</button>
                </div>
            </div>

            {/* Filters */}
            <div className="filter-bar">
                <div className="search-input-wrap">
                    <RiSearchLine className="search-icon" />
                    <input className="form-input" style={{ paddingLeft: 36, minWidth: 240 }} placeholder="Name or SKU…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <RiFilterLine style={{ color: 'var(--text-secondary)' }} />
                <select className="form-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                    <option>All</option>
                    {SPARE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <select className="form-select" value={filterBrand} onChange={e => setFilterBrand(e.target.value)}>
                    <option>All</option>
                    {[...new Set(spares.map(s => s.brand))].map(b => <option key={b}>{b}</option>)}
                </select>
                {selected.length > 0 && (
                    <button className="btn btn-danger btn-sm" onClick={deleteSelected}><RiDeleteBinLine /> Delete ({selected.length})</button>
                )}
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th><input type="checkbox" onChange={toggleAll} checked={selected.length === filtered.length && filtered.length > 0} /></th>
                            <th>SKU</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Vendor</th>
                            <th style={{ textAlign: 'right' }}>Rate (₹)</th>
                            <th style={{ textAlign: 'center' }}>Stock</th>
                            <th style={{ textAlign: 'center' }}>Min Stock</th>
                            <th>GST</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(s => (
                            <tr key={s.id} style={{ background: s.stock <= s.minStock ? 'rgba(239,68,68,0.04)' : undefined }}>
                                <td><input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggleSelect(s.id)} /></td>
                                <td><span style={{ fontFamily: 'monospace', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{s.sku}</span></td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                                    {s.brand && <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{s.brand}</div>}
                                </td>
                                <td><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.category}</span></td>
                                <td>{mockVendors.find(v => v.id === s.vendor)?.name || '—'}</td>
                                <td style={{ textAlign: 'right', fontWeight: 700 }}>{s.rate.toLocaleString('en-IN')}</td>
                                <td style={{ textAlign: 'center' }}>
                                    <span style={{ fontWeight: 700, color: s.stock <= s.minStock ? 'var(--danger)' : 'var(--success)' }}>{s.stock}</span>
                                    {s.stock <= s.minStock && <span style={{ marginLeft: 4, fontSize: '0.7rem', color: 'var(--danger)' }}>LOW</span>}
                                </td>
                                <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{s.minStock}</td>
                                <td>{s.gstRate}%</td>
                                <td><button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)}><RiEditLine /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">{editId ? 'Edit' : 'Add'} Spare Part</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="form-label">Part Name *</label>
                                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="ETA 2824 Movement" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">SKU *</label>
                                <input className="form-input" value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="MVT-ETA2824" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                                    {SPARE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Rate (₹)</label>
                                <input type="number" className="form-input" value={form.rate} onChange={e => set('rate', e.target.value)} min={0} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">GST Rate (%)</label>
                                <select className="form-select" value={form.gstRate} onChange={e => set('gstRate', Number(e.target.value))}>
                                    {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Opening Stock</label>
                                <input type="number" className="form-input" value={form.stock} onChange={e => set('stock', e.target.value)} min={0} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Min Stock</label>
                                <input type="number" className="form-input" value={form.minStock} onChange={e => set('minStock', e.target.value)} min={0} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Vendor</label>
                                <select className="form-select" value={form.vendor} onChange={e => set('vendor', e.target.value)}>
                                    <option value="">— Select vendor —</option>
                                    {mockVendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">HSN Code</label>
                                <input className="form-input" value={form.hsn} onChange={e => set('hsn', e.target.value)} placeholder="9114" />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={save}>{editId ? 'Update' : 'Add Spare'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
