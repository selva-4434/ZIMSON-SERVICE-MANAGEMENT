import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLocalDraft } from '../hooks/useLocalDraft';
import { mockCustomers, mockTechnicians, BRANDS, SERVICE_TYPES, REGIONS } from '../services/mockData';
import {
    RiArrowLeftLine, RiArrowRightLine, RiCheckLine, RiSaveLine,
    RiUserSearchLine, RiArrowUpCircleLine, RiTimer2Line
} from 'react-icons/ri';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const STEPS = ['Customer Details', 'Watch Details', 'Service Details'];

const initForm = {
    // Step 1
    customerSearch: '', selectedCustomer: null, customerType: 'B2C',
    newCustomerName: '', newCustomerPhone: '', newCustomerEmail: '', newCustomerCity: '', newCustomerGSTIN: '',
    isNewCustomer: false,
    // Step 2
    brand: '', model: '', serialNo: '', color: '', yearOfPurchase: '', region: '', watchCondition: 'Good',
    // Step 3
    issueDescription: '', serviceType: '', estimateAmount: '', assignedTech: '', techGrade: 'Grade A',
    urgency: 'Normal', accessories: [], notes: '',
};

export default function SRFForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { draft, saveDraft, clearDraft } = useLocalDraft('srf-form');
    const [step, setStep] = useState(0);
    const [form, setForm] = useState(() => draft || { ...initForm });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [generatedSR, setGeneratedSR] = useState('');
    const [customerResults, setCustomerResults] = useState([]);

    const set = (key, val) => {
        setForm(f => { const n = { ...f, [key]: val }; saveDraft(n); return n; });
        if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }));
    };

    const searchCustomers = (q) => {
        set('customerSearch', q);
        if (q.length > 1) {
            setCustomerResults(mockCustomers.filter(c =>
                c.name.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q)
            ));
        } else setCustomerResults([]);
    };

    const selectCustomer = (c) => {
        setForm(f => ({ ...f, selectedCustomer: c, customerSearch: c.name, customerType: c.type, isNewCustomer: false }));
        setCustomerResults([]);
    };

    const validateStep = () => {
        const e = {};
        if (step === 0) {
            if (!form.selectedCustomer && !form.isNewCustomer) e.customerSearch = 'Select or add a customer';
            if (form.isNewCustomer && !form.newCustomerName) e.newCustomerName = 'Name is required';
            if (form.isNewCustomer && !form.newCustomerPhone) e.newCustomerPhone = 'Phone is required';
        }
        if (step === 1) {
            if (!form.brand) e.brand = 'Select a brand';
            if (!form.model) e.model = 'Model is required';
            if (!form.region) e.region = 'Region is required';
        }
        if (step === 2) {
            if (!form.issueDescription) e.issueDescription = 'Describe the issue';
            if (!form.serviceType) e.serviceType = 'Select service type';
            if (!form.estimateAmount) e.estimateAmount = 'Enter estimate amount';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const nextStep = () => { if (validateStep()) setStep(s => s + 1); };
    const prevStep = () => setStep(s => s - 1);

    const handleSubmit = async () => {
        if (!validateStep()) return;
        setSubmitting(true);
        await new Promise(r => setTimeout(r, 1200));
        const today = new Date();
        const srNum = `ZMS/${form.region?.slice(0, 3).toUpperCase()}/${today.getFullYear()}/${String(Math.floor(Math.random() * 900) + 100)}`;
        setGeneratedSR(srNum);
        setSubmitted(true);
        clearDraft();
        setSubmitting(false);
        toast.success(`SR ${srNum} created successfully!`);
    };

    const filteredTechs = mockTechnicians.filter(t => t.grade === form.techGrade);

    if (submitted) {
        return (
            <div style={{ maxWidth: 500, margin: '80px auto', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: 16 }}>✅</div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>SRF Created!</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>Service Request Number:</p>
                <div style={{ background: 'var(--primary-50)', color: 'var(--primary)', fontWeight: 800, fontSize: '1.1rem', borderRadius: 10, padding: '12px 24px', display: 'inline-block', margin: '8px 0 24px' }}>{generatedSR}</div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '0.88rem' }}>An OTP confirmation has been sent to the customer. Proceed to estimate approval.</p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                    <button className="btn btn-secondary" onClick={() => navigate('/estimate')}>Go to Estimate</button>
                    <button className="btn btn-primary" onClick={() => { setForm({ ...initForm }); setStep(0); setSubmitted(false); }}>New SRF</button>
                    <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>Dashboard</button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <div className="page-header">
                <div>
                    <h1 className="page-title">{id ? 'Edit Service Request' : 'New Service Request'}</h1>
                    <p className="page-subtitle">Fill all steps to create an SRF</p>
                </div>
                <button className="btn btn-ghost" onClick={() => navigate(-1)}><RiArrowLeftLine /> Back</button>
            </div>

            {/* Stepper */}
            <div className="stepper">
                {STEPS.map((label, i) => (
                    <div key={i} className={`step ${i < step ? 'completed' : ''} ${i === step ? 'active' : ''}`}>
                        <div className="step-circle">
                            {i < step ? <RiCheckLine /> : i + 1}
                        </div>
                        <div className="step-label">{label}</div>
                    </div>
                ))}
            </div>

            <div className="card">
                {/* STEP 1: Customer Details */}
                {step === 0 && (
                    <div>
                        <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <RiUserSearchLine style={{ color: 'var(--primary)' }} /> Customer Details
                        </h3>

                        <div className="form-row form-row-2" style={{ marginBottom: 0 }}>
                            <div className="form-group">
                                <label className="form-label">Customer Type</label>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    {['B2C', 'B2B'].map(t => (
                                        <button key={t} type="button"
                                            className={`btn ${form.customerType === t ? 'btn-primary' : 'btn-ghost'} btn-sm`}
                                            onClick={() => set('customerType', t)}>{t}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Mode</label>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <button type="button" className={`btn ${!form.isNewCustomer ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => { set('isNewCustomer', false); }}>Search Existing</button>
                                    <button type="button" className={`btn ${form.isNewCustomer ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => { set('isNewCustomer', true); }}>+ Add New</button>
                                </div>
                            </div>
                        </div>

                        {!form.isNewCustomer ? (
                            <div className="form-group" style={{ position: 'relative' }}>
                                <label className="form-label">Search Customer <span className="required">*</span></label>
                                <div className="search-input-wrap">
                                    <RiUserSearchLine className="search-icon" />
                                    <input className={`form-input ${errors.customerSearch ? 'error' : ''}`} style={{ paddingLeft: 36 }}
                                        placeholder="Name or phone number…"
                                        value={form.customerSearch}
                                        onChange={e => searchCustomers(e.target.value)} />
                                </div>
                                {errors.customerSearch && <div className="form-error">{errors.customerSearch}</div>}
                                {customerResults.length > 0 && (
                                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, boxShadow: 'var(--shadow)', zIndex: 10 }}>
                                        {customerResults.map(c => (
                                            <div key={c.id} onClick={() => selectCustomer(c)}
                                                style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</div>
                                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{c.phone} • {c.city}</div>
                                                </div>
                                                <span className={`badge ${c.type === 'B2B' ? 'badge-ho' : 'badge-new'}`}>{c.type}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {form.selectedCustomer && (
                                    <div className="alert alert-success" style={{ marginTop: 10 }}>
                                        ✅ Selected: <strong>{form.selectedCustomer.name}</strong> — {form.selectedCustomer.phone} ({form.selectedCustomer.city})
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="form-row form-row-2">
                                    <div className="form-group">
                                        <label className="form-label">Full Name <span className="required">*</span></label>
                                        <input className={`form-input ${errors.newCustomerName ? 'error' : ''}`} value={form.newCustomerName} onChange={e => set('newCustomerName', e.target.value)} placeholder="Customer name" />
                                        {errors.newCustomerName && <div className="form-error">{errors.newCustomerName}</div>}
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone Number <span className="required">*</span></label>
                                        <input className={`form-input ${errors.newCustomerPhone ? 'error' : ''}`} value={form.newCustomerPhone} onChange={e => set('newCustomerPhone', e.target.value)} placeholder="10-digit mobile" maxLength={10} />
                                        {errors.newCustomerPhone && <div className="form-error">{errors.newCustomerPhone}</div>}
                                    </div>
                                </div>
                                <div className="form-row form-row-2">
                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input className="form-input" value={form.newCustomerEmail} onChange={e => set('newCustomerEmail', e.target.value)} placeholder="email@example.com" type="email" />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">City</label>
                                        <input className="form-input" value={form.newCustomerCity} onChange={e => set('newCustomerCity', e.target.value)} placeholder="City name" />
                                    </div>
                                </div>
                                {form.customerType === 'B2B' && (
                                    <div className="form-group">
                                        <label className="form-label">GSTIN</label>
                                        <input className="form-input" value={form.newCustomerGSTIN} onChange={e => set('newCustomerGSTIN', e.target.value)} placeholder="15-character GSTIN" maxLength={15} />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* STEP 2: Watch Details */}
                {step === 1 && (
                    <div>
                        <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <RiTimer2Line style={{ color: 'var(--primary)' }} /> Watch Details
                        </h3>
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">Brand <span className="required">*</span></label>
                                <select className={`form-select ${errors.brand ? 'error' : ''}`} value={form.brand} onChange={e => set('brand', e.target.value)}>
                                    <option value="">Select brand</option>
                                    {BRANDS.map(b => <option key={b}>{b}</option>)}
                                </select>
                                {errors.brand && <div className="form-error">{errors.brand}</div>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Model <span className="required">*</span></label>
                                <input className={`form-input ${errors.model ? 'error' : ''}`} value={form.model} onChange={e => set('model', e.target.value)} placeholder="e.g. Submariner 116610" />
                                {errors.model && <div className="form-error">{errors.model}</div>}
                            </div>
                        </div>
                        <div className="form-row form-row-3">
                            <div className="form-group">
                                <label className="form-label">Serial Number</label>
                                <input className="form-input" value={form.serialNo} onChange={e => set('serialNo', e.target.value)} placeholder="Serial / Ref. no." />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Color / Dial</label>
                                <input className="form-input" value={form.color} onChange={e => set('color', e.target.value)} placeholder="e.g. Black Dial" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Year of Purchase</label>
                                <input className="form-input" type="number" min={1980} max={2024} value={form.yearOfPurchase} onChange={e => set('yearOfPurchase', e.target.value)} placeholder="YYYY" />
                            </div>
                        </div>
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">Service Region <span className="required">*</span></label>
                                <select className={`form-select ${errors.region ? 'error' : ''}`} value={form.region} onChange={e => set('region', e.target.value)}>
                                    <option value="">Select region</option>
                                    {REGIONS.map(r => <option key={r}>{r}</option>)}
                                </select>
                                {errors.region && <div className="form-error">{errors.region}</div>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Watch Condition</label>
                                <select className="form-select" value={form.watchCondition} onChange={e => set('watchCondition', e.target.value)}>
                                    {['Excellent', 'Good', 'Fair', 'Poor'].map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Watch Photo Upload</label>
                            <div style={{ border: '2px dashed var(--border)', borderRadius: 10, padding: '24px', textAlign: 'center', background: 'var(--surface-2)', cursor: 'pointer' }}>
                                <RiArrowUpCircleLine style={{ fontSize: '2rem', color: 'var(--text-muted)', marginBottom: 8 }} />
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Drag & drop watch photos here, or <strong style={{ color: 'var(--primary)' }}>browse files</strong></p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 4 }}>PNG, JPG up to 5MB each</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 3: Service Details */}
                {step === 2 && (
                    <div>
                        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Service Details</h3>
                        <div className="form-group">
                            <label className="form-label">Issue Description <span className="required">*</span></label>
                            <textarea className={`form-textarea ${errors.issueDescription ? 'error' : ''}`}
                                value={form.issueDescription} onChange={e => set('issueDescription', e.target.value)}
                                placeholder="Describe the problem with the watch in detail…" rows={4} />
                            {errors.issueDescription && <div className="form-error">{errors.issueDescription}</div>}
                        </div>
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">Service Type <span className="required">*</span></label>
                                <select className={`form-select ${errors.serviceType ? 'error' : ''}`} value={form.serviceType} onChange={e => set('serviceType', e.target.value)}>
                                    <option value="">Select service type</option>
                                    {SERVICE_TYPES.map(s => <option key={s}>{s}</option>)}
                                </select>
                                {errors.serviceType && <div className="form-error">{errors.serviceType}</div>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Preliminary Estimate (₹) <span className="required">*</span></label>
                                <input type="number" className={`form-input ${errors.estimateAmount ? 'error' : ''}`}
                                    value={form.estimateAmount} onChange={e => set('estimateAmount', e.target.value)}
                                    placeholder="0.00" min={0} />
                                {errors.estimateAmount && <div className="form-error">{errors.estimateAmount}</div>}
                            </div>
                        </div>
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">Technician Grade</label>
                                <select className="form-select" value={form.techGrade} onChange={e => { set('techGrade', e.target.value); set('assignedTech', ''); }}>
                                    {['Grade A', 'Grade B', 'Grade C'].map(g => <option key={g}>{g}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Assign Technician</label>
                                <select className="form-select" value={form.assignedTech} onChange={e => set('assignedTech', e.target.value)}>
                                    <option value="">Auto-assign later</option>
                                    {filteredTechs.map(t => <option key={t.id} value={t.id}>{t.name} ({t.region}) — {t.activeJobs} jobs</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Urgency</label>
                            <div style={{ display: 'flex', gap: 10 }}>
                                {['Normal', 'Urgent', 'Express'].map(u => (
                                    <button key={u} type="button"
                                        className={`btn btn-sm ${form.urgency === u ? (u === 'Express' ? 'btn-danger' : u === 'Urgent' ? 'btn-primary' : 'btn-success') : 'btn-ghost'}`}
                                        onClick={() => set('urgency', u)}>{u}</button>
                                ))}
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Additional Notes</label>
                            <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} placeholder="Any special instructions or accessories received…" />
                        </div>

                        {/* Summary */}
                        <div className="alert alert-info">
                            <div>
                                <strong>SR Summary Preview</strong><br />
                                <span style={{ fontSize: '0.82rem' }}>
                                    Customer: {form.selectedCustomer?.name || form.newCustomerName || '—'} •
                                    Watch: {form.brand} {form.model} •
                                    Estimate: ₹{Number(form.estimateAmount || 0).toLocaleString('en-IN')} •
                                    Region: {form.region}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                        {step > 0 && (
                            <button className="btn btn-ghost" onClick={prevStep}><RiArrowLeftLine /> Back</button>
                        )}
                        <button className="btn btn-ghost btn-sm" onClick={() => { saveDraft(form); toast.success('Draft saved!'); }}>
                            <RiSaveLine /> Save Draft
                        </button>
                    </div>
                    {step < STEPS.length - 1 ? (
                        <button className="btn btn-primary" onClick={nextStep}>Next Step <RiArrowRightLine /></button>
                    ) : (
                        <button className="btn btn-success" onClick={handleSubmit} disabled={submitting}>
                            {submitting ? <><span className="spinner" /> Creating SR…</> : <><RiCheckLine /> Submit SRF</>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
