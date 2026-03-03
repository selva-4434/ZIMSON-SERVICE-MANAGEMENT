import { useState, useEffect, useRef } from 'react';
import { mockSRs, mockTechnicians, mockSpares, REGIONS } from '../services/mockData';
import StatusBadge from '../components/common/StatusBadge';
import BrandServiceEstimation from './BrandServiceEstimation';
import {
    RiSearchLine, RiToolsLine, RiMoneyDollarCircleLine,
    RiCheckboxCircleLine, RiTruckLine, RiKeyLine,
    RiFileTextLine, RiBankCardLine, RiCloseCircleLine,
    RiArrowRightLine, RiUserStarLine, RiMailSendLine,
    RiShieldCheckLine, RiAddLine, RiDeleteBinLine,
    RiAlertLine, RiRefreshLine, RiTimeLine,
    RiSendPlaneLine, RiKeyLine as RiKeyIcon
} from 'react-icons/ri';
import toast from 'react-hot-toast';

/* ── Workflow Steps ─────────────────────────────────────────────── */
const WORKFLOW_STEPS = [
    { key: 'analysis', label: 'Watch Analysis', icon: RiSearchLine, color: '#3b82f6' },
    { key: 'estimate', label: 'Estimate Decision', icon: RiMoneyDollarCircleLine, color: '#f59e0b' },
    { key: 'repair', label: 'Physical Repair', icon: RiToolsLine, color: '#8b5cf6' },
    { key: 'spares', label: 'Spare Parts Used', icon: RiAddLine, color: '#06b6d4' },
    { key: 'ship', label: 'Send to Store', icon: RiTruckLine, color: '#10b981' },
    // { key: 'handoverOtp', label: 'OTP Handover', icon: RiKeyLine, color: '#f97316' },
    { key: 'invoice', label: 'Invoicing', icon: RiFileTextLine, color: '#6366f1' },
    // { key: 'payment', label: 'Payment', icon: RiBankCardLine, color: '#14b8a6' },
    // { key: 'close', label: 'SR Close', icon: RiCloseCircleLine, color: '#ef4444' },
];

const ACTIVE_SRS = mockSRs.filter(s => s.status !== 'Closed');

export default function HOUserPanel() {
    const [selected, setSelected] = useState(null);
    const [currentStep, setCurrentStep] = useState({});       // srId → step index
    const [techAssign, setTechAssign] = useState({});          // srId → tech obj
    const [analysisNotes, setAnalysisNotes] = useState({});    // srId → string
    const [estimateOk, setEstimateOk] = useState({});          // srId → 'yes'|'no'|null
    const [reEstimate, setReEstimate] = useState({});          // srId → { amount, spareCode, notes }
    const [customerApproval, setCustomerApproval] = useState({}); // srId → 'pending'|'yes'|'no'
    const [approvalOtp, setApprovalOtp] = useState({});        // srId → { sent, otp, value }
    const [repairDone, setRepairDone] = useState({});
    const [spareParts, setSpareParts] = useState({});           // srId → [{ spareId, qty }]
    const [shipped, setShipped] = useState({});
    const [handoverOtp, setHandoverOtp] = useState({});        // srId → { value, verified }
    const [invoiced, setInvoiced] = useState({});
    const [paymentMode, setPaymentMode] = useState({});
    const [paymentDone, setPaymentDone] = useState({});
    const [srClosed, setSrClosed] = useState({});
    const [searchQ, setSearchQ] = useState('');
    // Brand service flow state
    const [brandSend, setBrandSend] = useState({});        // srId → 'pending'|'approved'|'rejected'
    const [brandOtp, setBrandOtp] = useState({});           // srId → { sent, otp, value, timer, verified }
    const [showBrandForm, setShowBrandForm] = useState({}); // srId → boolean
    const brandTimerRef = useRef({});

    const getStep = (srId) => currentStep[srId] ?? 0;
    const advanceStep = (srId) => setCurrentStep(s => ({ ...s, [srId]: (s[srId] ?? 0) + 1 }));
    const goToStep = (srId, idx) => setCurrentStep(s => ({ ...s, [srId]: idx }));

    const filteredSRs = ACTIVE_SRS.filter(sr =>
        !searchQ || sr.srNumber.toLowerCase().includes(searchQ.toLowerCase()) ||
        sr.brand.toLowerCase().includes(searchQ.toLowerCase()) ||
        sr.customer?.name?.toLowerCase().includes(searchQ.toLowerCase())
    );

    /* ── Render the step content for the selected SR ────────────── */
    const renderStepContent = () => {
        if (!selected) return null;
        const sid = selected.id;
        const stepIdx = getStep(sid);
        const stepKey = WORKFLOW_STEPS[stepIdx]?.key;

        switch (stepKey) {
            /* ─ 1. Analysis ──────────────────────────────────── */
            case 'analysis':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiSearchLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#3b82f6' }} />Watch Analysis</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Technician analyzes the watch and records findings.
                        </p>
                        {/* Assign Technician */}
                        <div className="form-group">
                            <label className="form-label">Assign Technician for Analysis</label>
                            <select className="form-select" value={techAssign[sid]?.id || ''} onChange={e => {
                                const t = mockTechnicians.find(x => x.id === e.target.value);
                                setTechAssign(a => ({ ...a, [sid]: t }));
                            }}>
                                <option value="">Select technician</option>
                                {mockTechnicians.map(t => (
                                    <option key={t.id} value={t.id}>{t.name} ({t.region}) — {t.grade} — {t.activeJobs} jobs</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Analysis Notes</label>
                            <textarea className="form-textarea" rows={4} placeholder="Document findings, issues, required repairs…"
                                value={analysisNotes[sid] || ''} onChange={e => setAnalysisNotes(n => ({ ...n, [sid]: e.target.value }))} />
                        </div>
                        <button className="btn btn-primary" disabled={!techAssign[sid] || !analysisNotes[sid]}
                            onClick={() => { advanceStep(sid); toast.success('Analysis completed!'); }}>
                            Complete Analysis <RiArrowRightLine />
                        </button>
                    </div>
                );

            /* ─ 2. Estimate Decision ─────────────────────────── */
            case 'estimate':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiMoneyDollarCircleLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#f59e0b' }} />Estimate Decision</div>
                        </div>
                        <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '14px 18px', marginBottom: 16 }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Current Estimate</div>
                            <div style={{ fontWeight: 800, fontSize: '1.3rem', color: 'var(--primary)' }}>₹{selected.estimateAmount?.toLocaleString('en-IN')}</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Is the technician OK with the current estimate?
                        </p>

                        {/* Brand Service Form (full-page overlay) */}
                        {showBrandForm[sid] ? (
                            <BrandServiceEstimation
                                sr={selected}
                                onBack={() => setShowBrandForm(s => ({ ...s, [sid]: false }))}
                                onSubmit={(data) => {
                                    setShowBrandForm(s => ({ ...s, [sid]: false }));
                                    toast.success('Brand Service Estimation submitted! Watch will be sent to brand.');
                                    setSrClosed(c => ({ ...c, [sid]: true }));
                                    goToStep(sid, WORKFLOW_STEPS.length - 1);
                                }}
                            />
                        ) : (
                            <>
                                <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                                    <button className={`btn ${estimateOk[sid] === 'yes' ? 'btn-success' : 'btn-ghost'}`}
                                        onClick={() => setEstimateOk(e => ({ ...e, [sid]: 'yes' }))}>
                                        <RiCheckboxCircleLine /> Yes — Proceed to Repair
                                    </button>
                                    <button className={`btn ${estimateOk[sid] === 'no' ? 'btn-danger' : 'btn-ghost'}`}
                                        onClick={() => setEstimateOk(e => ({ ...e, [sid]: 'no' }))}>
                                        <RiAlertLine /> No — Re-estimate Required
                                    </button>
                                    <button className={`btn ${estimateOk[sid] === 'brand' ? 'btn-primary' : 'btn-ghost'}`}
                                        style={{ borderColor: estimateOk[sid] === 'brand' ? '#7c3aed' : undefined, color: estimateOk[sid] === 'brand' ? '#7c3aed' : undefined }}
                                        onClick={() => setEstimateOk(e => ({ ...e, [sid]: 'brand' }))}>
                                        <RiSendPlaneLine /> Send to Brand Service
                                    </button>
                                </div>

                                {/* Yes path → advance */}
                                {estimateOk[sid] === 'yes' && (
                                    <button className="btn btn-primary" onClick={() => { advanceStep(sid); toast.success('Estimate approved, proceeding to repair'); }}>
                                        Proceed to Physical Repair <RiArrowRightLine />
                                    </button>
                                )}

                                {/* Brand Service path → OTP approval then form */}
                                {estimateOk[sid] === 'brand' && (
                                    <div style={{ background: 'linear-gradient(135deg, #ede9fe, #f5f3ff)', borderRadius: 12, padding: 20, border: '1px solid #c4b5fd' }}>
                                        <h4 style={{ fontWeight: 700, marginBottom: 8, color: '#5b21b6', display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <RiSendPlaneLine /> Send Watch to Brand Service Center
                                        </h4>
                                        <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: 16 }}>
                                            This watch cannot be repaired at HO and needs to be sent to the brand's own service center.
                                            Customer approval is required via OTP verification.
                                        </p>

                                        {/* Step 1: Send OTP to customer */}
                                        {!brandOtp[sid]?.sent && (
                                            <button className="btn btn-primary" onClick={() => {
                                                const otp = String(Math.floor(100000 + Math.random() * 900000));
                                                setBrandOtp(b => ({ ...b, [sid]: { sent: true, otp, value: '', timer: 60, verified: false } }));
                                                setBrandSend(s => ({ ...s, [sid]: 'pending' }));
                                                toast.success(`OTP sent to ${selected.customer?.phone || 'customer'}: ${otp}`, { duration: 10000, icon: '📱' });
                                                // Start countdown timer
                                                if (brandTimerRef.current[sid]) clearInterval(brandTimerRef.current[sid]);
                                                brandTimerRef.current[sid] = setInterval(() => {
                                                    setBrandOtp(prev => {
                                                        const cur = prev[sid];
                                                        if (!cur || cur.timer <= 1) {
                                                            clearInterval(brandTimerRef.current[sid]);
                                                            return { ...prev, [sid]: { ...cur, timer: 0 } };
                                                        }
                                                        return { ...prev, [sid]: { ...cur, timer: cur.timer - 1 } };
                                                    });
                                                }, 1000);
                                            }}>
                                                <RiMailSendLine /> Send OTP to Customer for Approval
                                            </button>
                                        )}

                                        {/* Step 2: OTP input & verify */}
                                        {brandOtp[sid]?.sent && !brandOtp[sid]?.verified && (
                                            <div style={{ marginTop: 12, padding: 16, background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                                                <h4 style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <RiKeyLine style={{ color: '#7c3aed' }} /> Enter Customer OTP
                                                </h4>
                                                <p style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: 10 }}>
                                                    OTP sent to {selected.customer?.phone || 'customer phone'}.
                                                    {brandOtp[sid]?.timer > 0 && <span style={{ color: '#7c3aed', fontWeight: 700 }}> Expires in {brandOtp[sid].timer}s</span>}
                                                    {brandOtp[sid]?.timer === 0 && <span style={{ color: '#ef4444', fontWeight: 700 }}> Expired — resend below</span>}
                                                </p>
                                                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
                                                    <input className="form-input" placeholder="______" maxLength={6}
                                                        value={brandOtp[sid]?.value || ''}
                                                        onChange={e => setBrandOtp(b => ({ ...b, [sid]: { ...b[sid], value: e.target.value.replace(/\D/g, '').slice(0, 6) } }))}
                                                        style={{ textAlign: 'center', letterSpacing: '0.5em', fontWeight: 700, fontSize: '1.1rem', fontFamily: 'monospace', maxWidth: 200 }} />
                                                    <button className="btn btn-success" disabled={(brandOtp[sid]?.value || '').length !== 6}
                                                        onClick={() => {
                                                            setBrandOtp(b => ({ ...b, [sid]: { ...b[sid], verified: true } }));
                                                            setBrandSend(s => ({ ...s, [sid]: 'approved' }));
                                                            if (brandTimerRef.current[sid]) clearInterval(brandTimerRef.current[sid]);
                                                            toast.success('Customer approved! Proceeding to Watch Observation & Service Estimation form.');
                                                        }}>
                                                        <RiShieldCheckLine /> Verify
                                                    </button>
                                                </div>
                                                {brandOtp[sid]?.timer === 0 && (
                                                    <button className="btn btn-ghost btn-sm" onClick={() => {
                                                        const otp = String(Math.floor(100000 + Math.random() * 900000));
                                                        setBrandOtp(b => ({ ...b, [sid]: { ...b[sid], otp, value: '', timer: 60 } }));
                                                        toast.success(`New OTP sent: ${otp}`, { duration: 10000, icon: '📱' });
                                                        brandTimerRef.current[sid] = setInterval(() => {
                                                            setBrandOtp(prev => {
                                                                const cur = prev[sid];
                                                                if (!cur || cur.timer <= 1) {
                                                                    clearInterval(brandTimerRef.current[sid]);
                                                                    return { ...prev, [sid]: { ...cur, timer: 0 } };
                                                                }
                                                                return { ...prev, [sid]: { ...cur, timer: cur.timer - 1 } };
                                                            });
                                                        }, 1000);
                                                    }}>
                                                        <RiRefreshLine /> Resend OTP
                                                    </button>
                                                )}
                                            </div>
                                        )}

                                        {/* Step 3: Approved → Go to Brand Service Estimation Form */}
                                        {brandOtp[sid]?.verified && (
                                            <div style={{ marginTop: 16 }}>
                                                <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <RiShieldCheckLine /> Customer approved brand service. Open the estimation form.
                                                </div>
                                                <button className="btn btn-primary" style={{ marginTop: 10 }}
                                                    onClick={() => setShowBrandForm(s => ({ ...s, [sid]: true }))}>
                                                    <RiFileTextLine /> Open Watch Observation & Service Estimation Form <RiArrowRightLine />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* No path → re-estimate + customer approval */}
                                {estimateOk[sid] === 'no' && (
                                    <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fffbeb)', borderRadius: 12, padding: 20, border: '1px solid #fcd34d' }}>
                                        <h4 style={{ fontWeight: 700, marginBottom: 12 }}>Re-Estimate Budget</h4>
                                        <div className="form-row form-row-2">
                                            <div className="form-group">
                                                <label className="form-label">New Estimate Amount (₹)</label>
                                                <input type="number" className="form-input" placeholder="0.00"
                                                    value={reEstimate[sid]?.amount || ''} onChange={e => setReEstimate(r => ({ ...r, [sid]: { ...(r[sid] || {}), amount: e.target.value } }))} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Spare Parts Code (Encrypted/Product Code)</label>
                                                <input className="form-input" placeholder="e.g. SP-ETA2824-X"
                                                    value={reEstimate[sid]?.spareCode || ''} onChange={e => setReEstimate(r => ({ ...r, [sid]: { ...(r[sid] || {}), spareCode: e.target.value } }))} />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Re-Estimate Notes for Supervisor</label>
                                            <textarea className="form-textarea" rows={3} placeholder="Detail the revised budget and spare requirements…"
                                                value={reEstimate[sid]?.notes || ''} onChange={e => setReEstimate(r => ({ ...r, [sid]: { ...(r[sid] || {}), notes: e.target.value } }))} />
                                        </div>

                                        {/* Send to Customer */}
                                        {!customerApproval[sid] && (
                                            <button className="btn btn-primary" disabled={!reEstimate[sid]?.amount}
                                                onClick={() => {
                                                    const otp = String(Math.floor(100000 + Math.random() * 900000));
                                                    setApprovalOtp(a => ({ ...a, [sid]: { sent: true, otp, value: '' } }));
                                                    setCustomerApproval(c => ({ ...c, [sid]: 'pending' }));
                                                    toast.success(`Approval link sent to ${selected.customer?.phone || 'customer'} via Email/SMS. OTP: ${otp}`, { duration: 8000, icon: '📧' });
                                                }}>
                                                <RiMailSendLine /> Send Link via Email + SMS + OTP
                                            </button>
                                        )}

                                        {/* Customer Approval Status */}
                                        {customerApproval[sid] === 'pending' && (
                                            <div style={{ marginTop: 16, padding: 16, background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                                                <h4 style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <RiTimeLine style={{ color: '#f59e0b' }} /> Customer Approval Page
                                                </h4>
                                                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                                                    Waiting for customer to approve the revised estimate of <strong>₹{Number(reEstimate[sid]?.amount || 0).toLocaleString('en-IN')}</strong>
                                                </p>
                                                <div style={{ display: 'flex', gap: 12 }}>
                                                    <button className="btn btn-success" onClick={() => {
                                                        setCustomerApproval(c => ({ ...c, [sid]: 'yes' }));
                                                        toast.success('Customer approved the revised estimate!');
                                                    }}>
                                                        <RiCheckboxCircleLine /> Customer Approved
                                                    </button>
                                                    <button className="btn btn-danger" onClick={() => {
                                                        setCustomerApproval(c => ({ ...c, [sid]: 'no' }));
                                                        toast.error('Customer rejected. SR will be closed.');
                                                    }}>
                                                        <RiCloseCircleLine /> Customer Rejected
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {customerApproval[sid] === 'yes' && (
                                            <div style={{ marginTop: 16 }}>
                                                <div className="alert alert-success">✅ Customer approved the revised estimate. Proceeding to repair.</div>
                                                <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={() => { advanceStep(sid); toast.success('Proceeding to repair'); }}>
                                                    Proceed to Physical Repair <RiArrowRightLine />
                                                </button>
                                            </div>
                                        )}

                                        {customerApproval[sid] === 'no' && (
                                            <div style={{ marginTop: 16 }}>
                                                <div className="alert alert-danger">❌ Customer rejected the revised estimate.</div>
                                                <button className="btn btn-danger" style={{ marginTop: 10 }} onClick={() => {
                                                    setSrClosed(c => ({ ...c, [sid]: true }));
                                                    goToStep(sid, WORKFLOW_STEPS.length - 1);
                                                    toast.success('SR Closed');
                                                }}>
                                                    <RiCloseCircleLine /> Close SR
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );

            /* ─ 3. Physical Repair ──────────────────────────── */
            case 'repair':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiToolsLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#8b5cf6' }} />Physical Repair</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Technician <strong>{techAssign[sid]?.name || 'assigned'}</strong> will physically repair the watch.
                        </p>
                        {!repairDone[sid] ? (
                            <button className="btn btn-success" onClick={() => { setRepairDone(r => ({ ...r, [sid]: true })); toast.success('Repair marked as completed!'); }}>
                                <RiCheckboxCircleLine /> Mark Repair as Done
                            </button>
                        ) : (
                            <>
                                <div className="alert alert-success">✅ Repair completed by {techAssign[sid]?.name || 'technician'}.</div>
                                <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={() => { advanceStep(sid); toast.success('Proceeding to spare parts'); }}>
                                    Next: Add Spare Parts <RiArrowRightLine />
                                </button>
                            </>
                        )}
                    </div>
                );

            /* ─ 4. Spare Parts Used ──────────────────────────── */
            case 'spares':
                const parts = spareParts[sid] || [];
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiAddLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#06b6d4' }} />Spare Parts Used</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Add the spare parts used for the repair. These will be reduced from inventory.
                        </p>
                        {parts.map((p, i) => (
                            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                                <select className="form-select" style={{ flex: 2 }} value={p.spareId} onChange={e => {
                                    const updated = [...parts]; updated[i].spareId = e.target.value;
                                    setSpareParts(s => ({ ...s, [sid]: updated }));
                                }}>
                                    <option value="">Select spare</option>
                                    {mockSpares.map(s => <option key={s.id} value={s.id}>{s.name} (Stock: {s.stock})</option>)}
                                </select>
                                <input type="number" className="form-input" style={{ flex: 1 }} placeholder="Qty" min={1} value={p.qty}
                                    onChange={e => { const updated = [...parts]; updated[i].qty = e.target.value; setSpareParts(s => ({ ...s, [sid]: updated })); }} />
                                <button className="btn btn-ghost btn-sm" onClick={() => { const updated = parts.filter((_, idx) => idx !== i); setSpareParts(s => ({ ...s, [sid]: updated })); }}>
                                    <RiDeleteBinLine style={{ color: '#ef4444' }} />
                                </button>
                            </div>
                        ))}
                        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }} onClick={() => setSpareParts(s => ({ ...s, [sid]: [...parts, { spareId: '', qty: 1 }] }))}>
                            <RiAddLine /> Add Spare Part
                        </button>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button className="btn btn-success" onClick={() => {
                                advanceStep(sid);
                                toast.success('Spare parts recorded. Status: Completed. Parts reduced from inventory.');
                            }}>
                                <RiCheckboxCircleLine /> Confirm — Mark Completed <RiArrowRightLine />
                            </button>
                        </div>
                    </div>
                );

            /* ─ 5. Send to Store ──────────────────────────────── */
            case 'ship':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiTruckLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#10b981' }} />Send Watch to Respective Store</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Watch will be shipped to the store at <strong>{selected.region}</strong> for customer handover.
                        </p>
                        <div className="form-group">
                            <label className="form-label">Destination Store / Region</label>
                            <input className="form-input" value={selected.region} readOnly style={{ background: 'var(--surface-2)' }} />
                        </div>
                        {!shipped[sid] ? (
                            <button className="btn btn-primary" onClick={() => { setShipped(s => ({ ...s, [sid]: true })); advanceStep(sid); toast.success(`Watch dispatched to ${selected.region} store!`); }}>
                                <RiTruckLine /> Dispatch to Store <RiArrowRightLine />
                            </button>
                        ) : (
                            <div className="alert alert-success">✅ Watch dispatched to {selected.region} store.</div>
                        )}
                    </div>
                );

            /* ─ 6. OTP Handover ──────────────────────────────── */
            case 'handoverOtp': {
                const ho = handoverOtp[sid] || { value: '', verified: false };
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiKeyLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#f97316' }} />OTP Verification for Handover</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Verify the customer's identity via OTP before handing over the watch.
                        </p>
                        {!ho.verified ? (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Enter 6-digit Handover OTP</label>
                                    <input className="form-input" placeholder="______" maxLength={6}
                                        value={ho.value}
                                        onChange={e => setHandoverOtp(h => ({ ...h, [sid]: { ...ho, value: e.target.value.replace(/\D/g, '').slice(0, 6) } }))}
                                        style={{ textAlign: 'center', letterSpacing: '0.5em', fontWeight: 700, fontSize: '1.1rem', fontFamily: 'monospace', maxWidth: 250 }} />
                                </div>
                                <button className="btn btn-success" disabled={ho.value.length !== 6}
                                    onClick={() => {
                                        setHandoverOtp(h => ({ ...h, [sid]: { ...ho, verified: true } }));
                                        toast.success('OTP verified! Watch handed over.');
                                        advanceStep(sid);
                                    }}>
                                    <RiShieldCheckLine /> Verify & Handover <RiArrowRightLine />
                                </button>
                            </>
                        ) : (
                            <div className="alert alert-success">✅ Watch handed over to customer successfully!</div>
                        )}
                    </div>
                );
            }

            /* ─ 7. Invoicing ─────────────────────────────────── */
            case 'invoice':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiFileTextLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#6366f1' }} />Invoicing</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Generate the invoice for this service request.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                            {[
                                ['Customer', selected.customer?.name],
                                ['SR Number', selected.srNumber],
                                ['Service Type', selected.serviceType],
                                ['Amount', `₹${(reEstimate[sid]?.amount || selected.estimateAmount)?.toLocaleString('en-IN')}`],
                            ].map(([k, v]) => (
                                <div key={k} style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px' }}>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{k}</div>
                                    <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 2 }}>{v}</div>
                                </div>
                            ))}
                        </div>
                        {!invoiced[sid] ? (
                            <button className="btn btn-primary" onClick={() => { setInvoiced(i => ({ ...i, [sid]: true })); advanceStep(sid); toast.success('Invoice generated!'); }}>
                                <RiFileTextLine /> Generate Invoice <RiArrowRightLine />
                            </button>
                        ) : (
                            <div className="alert alert-success">✅ Invoice #INV-{selected.srNumber?.split('/').pop()} generated.</div>
                        )}
                    </div>
                );

            /* ─ 8. Payment ───────────────────────────────────── */
            case 'payment':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiBankCardLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#14b8a6' }} />Payment</div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                            Record payment for service: <strong>₹{(reEstimate[sid]?.amount || selected.estimateAmount)?.toLocaleString('en-IN')}</strong>
                        </p>
                        <div className="form-group">
                            <label className="form-label">Payment Mode</label>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                {['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'].map(m => (
                                    <button key={m} type="button"
                                        className={`btn btn-sm ${paymentMode[sid] === m ? 'btn-primary' : 'btn-ghost'}`}
                                        onClick={() => setPaymentMode(p => ({ ...p, [sid]: m }))}>{m}</button>
                                ))}
                            </div>
                        </div>
                        {!paymentDone[sid] ? (
                            <button className="btn btn-success" disabled={!paymentMode[sid]}
                                onClick={() => { setPaymentDone(p => ({ ...p, [sid]: true })); advanceStep(sid); toast.success(`Payment of ₹${(reEstimate[sid]?.amount || selected.estimateAmount)?.toLocaleString('en-IN')} received via ${paymentMode[sid]}!`); }}>
                                <RiCheckboxCircleLine /> Confirm Payment <RiArrowRightLine />
                            </button>
                        ) : (
                            <div className="alert alert-success">✅ Payment received via {paymentMode[sid]}.</div>
                        )}
                    </div>
                );

            /* ─ 9. SR Close ──────────────────────────────────── */
            case 'close':
                return (
                    <div className="card">
                        <div className="card-header">
                            <div className="card-title"><RiCloseCircleLine style={{ verticalAlign: 'middle', marginRight: 6, color: '#ef4444' }} />SR Close</div>
                        </div>
                        {srClosed[sid] ? (
                            <div className="alert alert-success" style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '3rem', marginBottom: 10 }}>✅</div>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Service Request Closed</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>{selected.srNumber} has been closed successfully.</div>
                            </div>
                        ) : (
                            <>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                                    All steps are complete. Close this service request to finalize.
                                </p>
                                <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
                                    <div style={{ fontWeight: 700, marginBottom: 8 }}>Completion Summary</div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.82rem' }}>
                                        <div>Technician: <strong>{techAssign[sid]?.name || '—'}</strong></div>
                                        <div>Amount: <strong>₹{(reEstimate[sid]?.amount || selected.estimateAmount)?.toLocaleString('en-IN')}</strong></div>
                                        <div>Payment: <strong>{paymentMode[sid] || '—'}</strong></div>
                                        <div>Spares Used: <strong>{(spareParts[sid] || []).length} items</strong></div>
                                    </div>
                                </div>
                                <button className="btn btn-danger" onClick={() => { setSrClosed(c => ({ ...c, [sid]: true })); toast.success(`${selected.srNumber} closed successfully!`); }}>
                                    <RiCloseCircleLine /> Close SR
                                </button>
                            </>
                        )}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">HO User Panel</h1>
                    <p className="page-subtitle">Full repair workflow — Analysis → Estimate → Repair → Spares → Ship → Handover → Invoice → Pay → Close</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20, alignItems: 'start' }}>
                {/* Left: SR Queue */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <RiSearchLine style={{ color: 'var(--text-secondary)' }} />
                        <input className="form-input" style={{ border: 'none', padding: '4px 0', fontSize: '0.85rem', boxShadow: 'none' }}
                            placeholder="Search SR / brand / customer…" value={searchQ} onChange={e => setSearchQ(e.target.value)} />
                    </div>
                    <div style={{ maxHeight: 560, overflowY: 'auto' }}>
                        {filteredSRs.map(sr => (
                            <div key={sr.id} onClick={() => setSelected(sr)}
                                style={{
                                    padding: '14px 16px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer',
                                    background: selected?.id === sr.id ? 'var(--primary-50)' : 'transparent', transition: 'background 0.15s',
                                }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--primary)' }}>{sr.srNumber}</span>
                                    {srClosed[sr.id] ? <span className="badge badge-approved" style={{ fontSize: '0.65rem' }}>Closed</span>
                                        : <StatusBadge status={sr.status} size="sm" />}
                                </div>
                                <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{sr.brand} {sr.model}</div>
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{sr.customer?.name} • {sr.region}</div>
                                {/* Progress mini-bar */}
                                <div style={{ marginTop: 8, display: 'flex', gap: 3 }}>
                                    {WORKFLOW_STEPS.map((s, i) => (
                                        <div key={s.key} style={{
                                            flex: 1, height: 4, borderRadius: 2,
                                            background: i < getStep(sr.id) ? '#22c55e' : i === getStep(sr.id) ? '#3b82f6' : '#e5e7eb',
                                        }} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Workflow */}
                {selected ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {/* SR Info Header */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <div className="card-title">{selected.srNumber}</div>
                                    <div className="card-subtitle">{selected.brand} {selected.model} • {selected.region}</div>
                                </div>
                                {srClosed[selected.id] ?
                                    <span className="badge badge-approved">Closed</span>
                                    : <StatusBadge status={selected.status} />}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 10 }}>
                                {[['Customer', selected.customer?.name], ['Phone', selected.customer?.phone], ['Service', selected.serviceType]].map(([k, v]) => (
                                    <div key={k} style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px' }}>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{k}</div>
                                        <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 2 }}>{v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Workflow Stepper */}
                        <div className="card" style={{ padding: '14px 18px', overflow: 'auto' }}>
                            <div style={{ display: 'flex', gap: 2, minWidth: 'max-content' }}>
                                {WORKFLOW_STEPS.map((ws, i) => {
                                    const active = i === getStep(selected.id);
                                    const done = i < getStep(selected.id);
                                    const Icon = ws.icon;
                                    return (
                                        <div key={ws.key}
                                            onClick={() => { if (done) goToStep(selected.id, i); }}
                                            style={{
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                                                padding: '8px 10px', borderRadius: 10, cursor: done ? 'pointer' : 'default', flex: 1, minWidth: 72,
                                                background: active ? `${ws.color}15` : done ? '#f0fdf4' : 'transparent',
                                                border: active ? `2px solid ${ws.color}` : '2px solid transparent',
                                                transition: 'all 0.2s',
                                            }}>
                                            <div style={{
                                                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                background: done ? '#22c55e' : active ? ws.color : '#e5e7eb',
                                                color: done || active ? '#fff' : '#9ca3af', fontSize: '0.95rem',
                                            }}>
                                                {done ? <RiCheckboxCircleLine /> : <Icon />}
                                            </div>
                                            <span style={{
                                                fontSize: '0.65rem', fontWeight: active ? 700 : 600, textAlign: 'center',
                                                color: active ? ws.color : done ? '#16a34a' : 'var(--text-secondary)',
                                            }}>{ws.label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step Content */}
                        {renderStepContent()}
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <RiUserStarLine style={{ fontSize: '3rem', opacity: 0.3, marginBottom: 12 }} />
                            <div style={{ fontWeight: 600 }}>Select an SR from the queue</div>
                            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>to start the HO workflow process</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
