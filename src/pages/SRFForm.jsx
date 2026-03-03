import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLocalDraft } from '../hooks/useLocalDraft';
import { mockCustomers, mockTechnicians, BRANDS, SERVICE_TYPES } from '../services/mockData';
import {
    RiArrowLeftLine, RiArrowRightLine, RiCheckLine, RiSaveLine,
    RiUserSearchLine, RiArrowUpCircleLine, RiTimer2Line,
    RiPhoneLine, RiShieldCheckLine, RiMailSendLine
} from 'react-icons/ri';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const STEPS = ['Customer Details', 'Watch Details', 'Service Details'];

const initForm = {
    // Step 1
    customerSearch: '', selectedCustomer: null, customerType: 'B2C',
    newCustomerName: '', newCustomerPhone: '', newCustomerEmail: '', newCustomerCity: '',
    newCustomerPAN: '', newCustomerGSTIN: '',
    isNewCustomer: false,
    // Step 2
    brand: '', model: '', serialNo: '', color: '', watchCondition: 'Good',
    // Step 3
    issueDescription: '', serviceType: '', estimateAmount: '', assignedTech: '',
    priority: 'Normal', accessories: [], notes: '',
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

    // OTP Verification State
    const [otpSent, setOtpSent] = useState(false);
    const [otpValue, setOtpValue] = useState('');
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpTimer, setOtpTimer] = useState(0);
    const [generatedOtp, setGeneratedOtp] = useState('');
    const otpTimerRef = useRef(null);

    // OTP Timer Effect
    useEffect(() => {
        if (otpTimer > 0) {
            otpTimerRef.current = setTimeout(() => setOtpTimer(t => t - 1), 1000);
            return () => clearTimeout(otpTimerRef.current);
        }
    }, [otpTimer]);

    const sendOtp = () => {
        if (!form.newCustomerPhone || form.newCustomerPhone.length !== 10) {
            toast.error('Enter a valid 10-digit mobile number first');
            return;
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        setGeneratedOtp(otp);
        setOtpSent(true);
        setOtpVerified(false);
        setOtpValue('');
        setOtpTimer(60);
        toast.success(`OTP sent to ${form.newCustomerPhone}: ${otp}`, { duration: 6000, icon: '📱' });
    };

    const verifyOtp = () => {
        if (otpValue === generatedOtp) {
            setOtpVerified(true);
            setOtpTimer(0);
            toast.success('Phone number verified successfully!', { icon: '✅' });
        } else {
            toast.error('Invalid OTP. Please try again.');
        }
    };

    const resendOtp = () => {
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        setGeneratedOtp(otp);
        setOtpValue('');
        setOtpVerified(false);
        setOtpTimer(60);
        toast.success(`OTP resent to ${form.newCustomerPhone}: ${otp}`, { duration: 6000, icon: '📱' });
    };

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
            if (form.isNewCustomer) {
                if (!form.newCustomerName) e.newCustomerName = 'Name is required';
                if (!form.newCustomerPhone) e.newCustomerPhone = 'Phone is required';
                else if (!otpVerified) e.newCustomerPhone = 'Phone number must be verified via OTP';
                if (!form.newCustomerPAN) e.newCustomerPAN = 'PAN number is required';
                if (form.customerType === 'B2B' && !form.newCustomerGSTIN) e.newCustomerGSTIN = 'GSTIN is required for B2B customers';
            }
        }
        if (step === 1) {
            if (!form.brand) e.brand = 'Select a brand';
            if (!form.model) e.model = 'Model is required';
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
        const regionCode = (form.selectedCustomer?.region || 'GEN').slice(0, 3).toUpperCase();
        const srNum = `ZMS/${regionCode}/${today.getFullYear()}/${String(Math.floor(Math.random() * 900) + 100)}`;
        setGeneratedSR(srNum);
        setSubmitted(true);
        clearDraft();
        setSubmitting(false);
        toast.success(`SR ${srNum} created successfully!`);
    };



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
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                                            <div style={{ flex: 1 }}>
                                                <input className={`form-input ${errors.newCustomerPhone ? 'error' : ''}`}
                                                    value={form.newCustomerPhone}
                                                    onChange={e => { set('newCustomerPhone', e.target.value); if (otpVerified) { setOtpVerified(false); setOtpSent(false); setOtpValue(''); } }}
                                                    placeholder="10-digit mobile" maxLength={10}
                                                    disabled={otpVerified}
                                                    style={otpVerified ? { background: '#f0fdf4', borderColor: '#22c55e' } : {}}
                                                />
                                            </div>
                                            {!otpVerified && (
                                                <button type="button" className="btn btn-primary btn-sm"
                                                    onClick={sendOtp}
                                                    disabled={otpSent && otpTimer > 0}
                                                    style={{ marginTop: 1, whiteSpace: 'nowrap', minWidth: 100 }}>
                                                    <RiMailSendLine style={{ marginRight: 4 }} />
                                                    {otpSent && otpTimer > 0 ? `${otpTimer}s` : otpSent ? 'Resend' : 'Send OTP'}
                                                </button>
                                            )}
                                            {otpVerified && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: '#dcfce7', borderRadius: 8, border: '1px solid #22c55e', whiteSpace: 'nowrap', marginTop: 1 }}>
                                                    <RiShieldCheckLine style={{ color: '#16a34a', fontSize: '1.1rem' }} />
                                                    <span style={{ color: '#16a34a', fontWeight: 700, fontSize: '0.82rem' }}>Verified</span>
                                                </div>
                                            )}
                                        </div>
                                        {errors.newCustomerPhone && <div className="form-error">{errors.newCustomerPhone}</div>}

                                        {/* OTP Input Section */}
                                        {otpSent && !otpVerified && (
                                            <div style={{ marginTop: 12, padding: '14px 16px', background: 'linear-gradient(135deg, #eff6ff, #f0f9ff)', borderRadius: 10, border: '1px solid #bfdbfe' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                                                    <RiPhoneLine style={{ color: '#2563eb' }} />
                                                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e40af' }}>Enter the 6-digit OTP sent to {form.newCustomerPhone}</span>
                                                </div>
                                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                                    <input
                                                        className="form-input"
                                                        value={otpValue}
                                                        onChange={e => setOtpValue(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                                        placeholder="______"
                                                        maxLength={6}
                                                        style={{ flex: 1, textAlign: 'center', letterSpacing: '0.5em', fontWeight: 700, fontSize: '1.1rem', fontFamily: 'monospace' }}
                                                    />
                                                    <button type="button" className="btn btn-success btn-sm" onClick={verifyOtp}
                                                        disabled={otpValue.length !== 6}
                                                        style={{ minWidth: 90 }}>
                                                        <RiShieldCheckLine style={{ marginRight: 4 }} /> Verify
                                                    </button>
                                                </div>
                                                {otpTimer === 0 && (
                                                    <button type="button" className="btn-link" onClick={resendOtp}
                                                        style={{ marginTop: 8, fontSize: '0.78rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                                        Didn't receive OTP? Resend
                                                    </button>
                                                )}
                                            </div>
                                        )}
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
                                {/* PAN — mandatory for all customer types */}
                                <div className={`form-group ${form.customerType === 'B2B' ? '' : ''}`}>
                                    <label className="form-label">
                                        PAN Number <span className="required">*</span>
                                        <span style={{ marginLeft: 6, fontSize: '0.72rem', background: '#dbeafe', color: '#1d4ed8', padding: '2px 7px', borderRadius: 4, fontWeight: 600 }}>
                                            Required
                                        </span>
                                    </label>
                                    <input
                                        className={`form-input ${errors.newCustomerPAN ? 'error' : ''}`}
                                        value={form.newCustomerPAN}
                                        onChange={e => set('newCustomerPAN', e.target.value.toUpperCase())}
                                        placeholder="e.g. ABCDE1234F"
                                        maxLength={10}
                                        style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}
                                    />
                                    {errors.newCustomerPAN && <div className="form-error">{errors.newCustomerPAN}</div>}
                                </div>
                                {/* GSTIN — mandatory for B2B */}
                                {form.customerType === 'B2B' && (
                                    <div className="form-group">
                                        <label className="form-label">
                                            GSTIN <span className="required">*</span>
                                            <span style={{ marginLeft: 6, fontSize: '0.72rem', background: '#fef3c7', color: '#b45309', padding: '2px 7px', borderRadius: 4, fontWeight: 600 }}>
                                                B2B Mandatory
                                            </span>
                                        </label>
                                        <input className={`form-input ${errors.newCustomerGSTIN ? 'error' : ''}`} value={form.newCustomerGSTIN} onChange={e => set('newCustomerGSTIN', e.target.value)} placeholder="15-character GSTIN" maxLength={15} />
                                        {errors.newCustomerGSTIN && <div className="form-error">{errors.newCustomerGSTIN}</div>}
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
                        <div className="form-row form-row-2">
                            <div className="form-group">
                                <label className="form-label">Serial Number</label>
                                <input className="form-input" value={form.serialNo} onChange={e => set('serialNo', e.target.value)} placeholder="Serial / Ref. no." />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Color / Dial</label>
                                <input className="form-input" value={form.color} onChange={e => set('color', e.target.value)} placeholder="e.g. Black Dial" />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Watch Condition</label>
                            <select className="form-select" value={form.watchCondition} onChange={e => set('watchCondition', e.target.value)}>
                                {['Excellent', 'Good', 'Fair', 'Poor'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Watch Photo Upload</label>
                            <div style={{ border: '2px dashed var(--border)', borderRadius: 10, padding: '24px', textAlign: 'center', background: 'var(--surface-2)', cursor: 'pointer' }}>
                                <RiArrowUpCircleLine style={{ fontSize: '2rem', color: 'var(--text-muted)', marginBottom: 8 }} />
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Drag &amp; drop watch photos here, or <strong style={{ color: 'var(--primary)' }}>browse files</strong></p>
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
                        <div className="form-group">
                            <label className="form-label">Assign Technician</label>
                            <select className="form-select" value={form.assignedTech} onChange={e => set('assignedTech', e.target.value)}>
                                <option value="">Auto-assign later</option>
                                {mockTechnicians.map(t => <option key={t.id} value={t.id}>{t.name} ({t.region}) — {t.grade} — {t.activeJobs} jobs</option>)}
                            </select>
                        </div>

                        {/* Priority (renamed from Urgency) */}
                        <div className="form-group">
                            <label className="form-label">Priority</label>
                            <div style={{ display: 'flex', gap: 10 }}>
                                {[
                                    { label: 'Normal', color: 'btn-success' },
                                    { label: 'High', color: 'btn-primary' },
                                    { label: 'Critical', color: 'btn-danger' },
                                ].map(({ label, color }) => (
                                    <button key={label} type="button"
                                        className={`btn btn-sm ${form.priority === label ? color : 'btn-ghost'}`}
                                        onClick={() => set('priority', label)}>{label}</button>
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
                                    Priority: {form.priority}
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
