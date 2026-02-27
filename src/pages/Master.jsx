import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BRANDS, SERVICE_TYPES, REGIONS, SPARE_CATEGORIES, CUSTOMER_CATEGORIES } from '../services/mockData';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiCloseLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const MASTER_TABS = ['Brands', 'Service Types', 'Regions', 'Spare Categories', 'Customer Categories'];

const initData = {
    Brands: BRANDS.map((b, i) => ({ id: `B${i}`, name: b, active: true })),
    'Service Types': SERVICE_TYPES.map((s, i) => ({ id: `ST${i}`, name: s, active: true })),
    Regions: REGIONS.map((r, i) => ({ id: `R${i}`, name: r, active: true })),
    'Spare Categories': SPARE_CATEGORIES.map((c, i) => ({ id: `SC${i}`, name: c, active: true })),
    'Customer Categories': CUSTOMER_CATEGORIES.map((c, i) => ({ id: `CC${i}`, name: c, active: true })),
};

export default function Master() {
    const { tab } = useParams();
    const navigate = useNavigate();
    const activeTab = MASTER_TABS.find(t => t.toLowerCase().replace(/\s+/g, '-') === tab) || MASTER_TABS[0];

    const [data, setData] = useState(initData);
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [nameInput, setNameInput] = useState('');

    const items = data[activeTab] || [];

    const openAdd = () => { setEditId(null); setNameInput(''); setModal(true); };
    const openEdit = (item) => { setEditId(item.id); setNameInput(item.name); setModal(true); };

    const save = () => {
        const n = nameInput.trim();
        if (!n) { toast.error('Name is required'); return; }
        if (items.find(i => i.name.toLowerCase() === n.toLowerCase() && i.id !== editId)) {
            toast.error('Duplicate entry! This name already exists.'); return;
        }
        if (editId) {
            setData(d => ({ ...d, [activeTab]: d[activeTab].map(i => i.id === editId ? { ...i, name: n } : i) }));
            toast.success('Updated!');
        } else {
            setData(d => ({ ...d, [activeTab]: [...d[activeTab], { id: `NEW${Date.now()}`, name: n, active: true }] }));
            toast.success('Added!');
        }
        setModal(false);
    };

    const toggleActive = (id) => {
        setData(d => ({ ...d, [activeTab]: d[activeTab].map(i => i.id === id ? { ...i, active: !i.active } : i) }));
    };

    const deleteItems = (ids) => {
        setData(d => ({ ...d, [activeTab]: d[activeTab].filter(i => !ids.includes(i.id)) }));
        toast.success(`${ids.length} item(s) deleted`);
    };

    const [selected, setSelected] = useState([]);
    const toggleSel = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Master Data</h1>
                    <p className="page-subtitle">Manage all master records — {activeTab}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    {selected.length > 0 && (
                        <button className="btn btn-danger btn-sm" onClick={() => { deleteItems(selected); setSelected([]); }}>
                            <RiDeleteBinLine /> Delete ({selected.length})
                        </button>
                    )}
                    <button className="btn btn-primary" onClick={openAdd}><RiAddLine /> Add {activeTab.replace(/s$/, '')}</button>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: 20 }}>
                {MASTER_TABS.map(t => (
                    <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`}
                        onClick={() => { setSelected([]); navigate(`/master/${t.toLowerCase().replace(/\s+/g, '-')}`); }}>
                        {t}
                    </button>
                ))}
            </div>

            <div className="table-wrapper">
                <table className="table">
                    <thead>
                        <tr>
                            <th><input type="checkbox" onChange={e => setSelected(e.target.checked ? items.map(i => i.id) : [])} checked={selected.length === items.length && items.length > 0} /></th>
                            <th>#</th>
                            <th>Name</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, i) => (
                            <tr key={item.id}>
                                <td><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSel(item.id)} /></td>
                                <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{i + 1}</td>
                                <td style={{ fontWeight: 600 }}>{item.name}</td>
                                <td>
                                    <button onClick={() => toggleActive(item.id)} className={`badge ${item.active ? 'badge-completed' : 'badge-rejected'}`} style={{ cursor: 'pointer', border: 'none' }}>
                                        {item.active ? 'Active' : 'Inactive'}
                                    </button>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}><RiEditLine /></button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => deleteItems([item.id])}><RiDeleteBinLine style={{ color: 'var(--danger)' }} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {modal && (
                <div className="modal-overlay" onClick={() => setModal(false)}>
                    <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">{editId ? 'Edit' : 'Add'} {activeTab.replace(/s$/, '')}</div>
                            <button className="modal-close" onClick={() => setModal(false)}><RiCloseLine /></button>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Name *</label>
                            <input className="form-input" value={nameInput} onChange={e => setNameInput(e.target.value)}
                                placeholder={`Enter ${activeTab.replace(/s$/, '').toLowerCase()} name`}
                                onKeyDown={e => e.key === 'Enter' && save()} autoFocus />
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={save}>{editId ? 'Update' : 'Add'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
