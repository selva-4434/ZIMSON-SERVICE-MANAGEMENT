import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { mockSRs } from '../services/mockData';
import { RiSendPlaneLine, RiCheckboxCircleLine, RiCloseCircleLine, RiHistoryLine, RiKeyLine, RiLinkM, RiQrCodeLine, RiFileCopyLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const APPROVAL_TABS = ['OTP Verification', 'Approval Link'];

export default function EstimateApproval() {
    const { id } = useParams();
    const [srs, setSRs] = useState(mockSRs.filter(s => s.status === 'Pending Approval' || s.status === 'New'));
    const [selected, setSelected] = useState(null);
    const [approvalTab, setApprovalTab] = useState('OTP Verification');

    // OTP flow state
    const [sending, setSending] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [otpInput, setOtpInput] = useState('');
    const [otpVerified, setOtpVerified] = useState(false);

    // Link flow state
    const [linkGenerated, setLinkGenerated] = useState(false);
    const [linkToken, setLinkToken] = useState('');
    const [linkStatus, setLinkStatus] = useState('Pending');

    const sendOTP = async () => {
        setSending(true);
        await new Promise(r => setTimeout(r, 800));
        const code = String(Math.floor(100000 + Math.random() * 900000));
        setOtp(code);
        setOtpSent(true);
        setSending(false);
        toast.success(`OTP ${code} sent to ${selected?.customer?.phone} (demo: shown here)`);
    };

    const verifyOTP = () => {
        if (otpInput === otp) {
            setOtpVerified(true);
            toast.success('OTP verified! Estimate approved by customer.');
        } else {
            toast.error('Incorrect OTP. Please try again.');
        }
    };

    const generateLink = () => {
        const token = Math.random().toString(36).substring(2, 12).toUpperCase();
        setLinkToken(token);
        setLinkGenerated(true);
        setLinkStatus('Link Sent');
        toast.success('Approval link generated and ready to share!');
    };

    const copyLink = () => {
        const link = `https://approve.zimson.com/sr/${selected?.srNumber}?token=${linkToken}`;
        navigator.clipboard?.writeText(link).catch(() => { });
        toast.success('Link copied to clipboard!');
    };

    const simulateApprove = (decision) => {
        setLinkStatus(decision);
        setSRs(ss => ss.map(s => s.id === selected?.id ? { ...s, status: decision === 'Customer Approved' ? 'In Progress' : 'Rejected' } : s));
        toast.success(`Customer ${decision === 'Customer Approved' ? 'approved' : 'rejected'} the estimate via link!`);
    };

    const approveEstimate = () => {
        setSRs(ss => ss.map(s => s.id === selected?.id ? { ...s, status: 'In Progress' } : s));
        toast.success('Estimate approved! SR moved to In Progress.');
        resetFlow();
    };

    const rejectEstimate = () => {
        setSRs(ss => ss.map(s => s.id === selected?.id ? { ...s, status: 'Rejected' } : s));
        toast.error('Estimate rejected.');
        resetFlow();
    };

    const resetFlow = () => {
        setOtpSent(false); setOtp(''); setOtpInput(''); setOtpVerified(false);
        setLinkGenerated(false); setLinkToken(''); setLinkStatus('Pending');
    };

    const selectSR = (sr) => { setSelected(sr); resetFlow(); };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Estimate & Approval</h1>
                    <p className="page-subtitle">{srs.length} SR(s) awaiting customer approval</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>
                {/* SR List */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.88rem' }}>Pending Approvals</div>
                    {srs.length === 0 ? (
                        <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>No SRs pending approval</div>
                    ) : (
                        srs.map(sr => (
                            <div key={sr.id} onClick={() => selectSR(sr)}
                                style={{
                                    padding: '12px 16px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer',
                                    background: selected?.id === sr.id ? 'var(--primary-50)' : 'transparent', transition: 'background 0.15s'
                                }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{sr.srNumber}</span>
                                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.82rem' }}>₹{sr.estimateAmount?.toLocaleString('en-IN')}</span>
                                </div>
                                <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{sr.customer?.name}</div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{sr.brand} {sr.model} • {sr.region}</div>
                            </div>
                        ))
                    )}
                </div>

                {/* Detail Panel */}
                {selected ? (
                    <div>
                        {/* SR Summary */}
                        <div className="card" style={{ marginBottom: 16 }}>
                            <div className="card-header" style={{ marginBottom: 14 }}>
                                <div>
                                    <div className="card-title">{selected.srNumber}</div>
                                    <div className="card-subtitle">{selected.brand} {selected.model} — {selected.serviceType}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)' }}>₹{selected.estimateAmount?.toLocaleString('en-IN')}</div>
                                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Estimate Amount</div>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                                {[['Customer', selected.customer?.name], ['Phone', selected.customer?.phone], ['Region', selected.region]].map(([k, v]) => (
                                    <div key={k}>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 2 }}>{k}</div>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Dual Approval */}
                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 14 }}>
                                <RiKeyLine style={{ verticalAlign: 'middle', marginRight: 6 }} />Customer Approval
                            </div>

                            {/* Approval Mode Tabs */}
                            <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: 'var(--surface-2)', borderRadius: 10, padding: 4 }}>
                                {APPROVAL_TABS.map(tabLabel => (
                                    <button key={tabLabel} onClick={() => { setApprovalTab(tabLabel); resetFlow(); }}
                                        style={{
                                            flex: 1, padding: '8px 12px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer',
                                            background: approvalTab === tabLabel ? 'var(--surface)' : 'transparent',
                                            color: approvalTab === tabLabel ? 'var(--primary)' : 'var(--text-secondary)',
                                            boxShadow: approvalTab === tabLabel ? 'var(--shadow-sm)' : 'none', transition: 'all 0.2s'
                                        }}>
                                        {tabLabel === 'OTP Verification' ? '📱 OTP Verification' : '🔗 Approval Link'}
                                    </button>
                                ))}
                            </div>

                            {/* OTP Tab */}
                            {approvalTab === 'OTP Verification' && (
                                <div>
                                    {!otpSent ? (
                                        <div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginBottom: 16 }}>
                                                Send a 6-digit OTP to the customer's registered mobile number to get approval for the estimate.
                                            </p>
                                            <div className="alert alert-info" style={{ marginBottom: 16 }}>
                                                Will be sent to: <strong>{selected.customer?.phone}</strong> and email: <strong>{selected.customer?.email}</strong>
                                            </div>
                                            <button className="btn btn-primary" onClick={sendOTP} disabled={sending}>
                                                {sending ? <><span className="spinner" /> Sending OTP…</> : <><RiSendPlaneLine /> Send Estimate &amp; OTP to Customer</>}
                                            </button>
                                        </div>
                                    ) : !otpVerified ? (
                                        <div>
                                            <div className="alert alert-success" style={{ marginBottom: 16 }}>
                                                ✅ OTP sent to {selected.customer?.phone}. <span style={{ fontFamily: 'monospace', background: 'var(--surface-2)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>Demo OTP: {otp}</span>
                                            </div>
                                            <div className="form-group" style={{ maxWidth: 280 }}>
                                                <label className="form-label">Enter Customer OTP</label>
                                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                                    <input className="form-input" value={otpInput} onChange={e => setOtpInput(e.target.value)}
                                                        placeholder="6-digit OTP" maxLength={6} style={{ fontSize: '1.2rem', letterSpacing: '0.3em', textAlign: 'center', width: 180 }} />
                                                    <button className="btn btn-primary" onClick={verifyOTP}><RiCheckboxCircleLine /> Verify</button>
                                                </div>
                                                <button className="btn btn-ghost btn-sm" style={{ marginTop: 6 }} onClick={sendOTP}>Resend OTP</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div className="alert alert-success" style={{ marginBottom: 16 }}>✅ OTP Verified! Customer approved the estimate.</div>
                                            <div style={{ display: 'flex', gap: 10 }}>
                                                <button className="btn btn-success" onClick={approveEstimate}><RiCheckboxCircleLine /> Approve Estimate</button>
                                                <button className="btn btn-danger" onClick={rejectEstimate}><RiCloseCircleLine /> Reject</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Approval Link Tab */}
                            {approvalTab === 'Approval Link' && (
                                <div>
                                    {!linkGenerated ? (
                                        <div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginBottom: 16 }}>
                                                Generate a unique approval link to share with the customer via WhatsApp, SMS, or email. The customer clicks the link to approve or reject the estimate.
                                            </p>
                                            <button className="btn btn-primary" onClick={generateLink}>
                                                <RiLinkM /> Generate Approval Link
                                            </button>
                                        </div>
                                    ) : (
                                        <div>
                                            {/* Link Display */}
                                            <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '12px 14px', marginBottom: 16 }}>
                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Approval Link</div>
                                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                                    <code style={{ flex: 1, fontSize: '0.76rem', background: 'var(--surface)', padding: '6px 10px', borderRadius: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', border: '1px solid var(--border)' }}>
                                                        https://approve.zimson.com/sr/{selected.srNumber}?token={linkToken}
                                                    </code>
                                                    <button className="btn btn-ghost btn-sm" onClick={copyLink}><RiFileCopyLine /></button>
                                                </div>
                                            </div>

                                            {/* QR Code Visual */}
                                            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
                                                <div style={{ textAlign: 'center' }}>
                                                    <div style={{ width: 100, height: 100, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                                                        <RiQrCodeLine style={{ fontSize: '3.5rem', color: '#1A3C6E' }} />
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Scan QR Code</div>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Share Options</div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                                        {['WhatsApp', 'SMS', 'Email'].map(ch => (
                                                            <button key={ch} className="btn btn-outline btn-sm" onClick={() => toast.success(`Link sent via ${ch} to ${selected.customer?.name}!`)}>
                                                                Send via {ch}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 8, marginBottom: 16 }}>
                                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: linkStatus === 'Customer Approved' ? '#16a34a' : linkStatus === 'Customer Rejected' ? '#dc2626' : '#d97706', animation: linkStatus === 'Link Sent' ? 'pulse 2s infinite' : 'none' }} />
                                                <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>{linkStatus}</span>
                                                {linkStatus === 'Link Sent' && <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginLeft: 'auto' }}>Waiting for customer response…</span>}
                                            </div>

                                            {/* Demo simulation */}
                                            {linkStatus === 'Link Sent' && (
                                                <div style={{ display: 'flex', gap: 8, marginBottom: 12, padding: '10px 14px', background: '#fffbeb', borderRadius: 8, border: '1px solid #fef3c7' }}>
                                                    <span style={{ fontSize: '0.78rem', color: '#92400e', flex: 1 }}>⚡ Demo: Simulate customer response:</span>
                                                    <button className="btn btn-success btn-sm" onClick={() => simulateApprove('Customer Approved')}>Approve</button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => simulateApprove('Customer Rejected')}>Reject</button>
                                                </div>
                                            )}

                                            {linkStatus === 'Customer Approved' && (
                                                <div>
                                                    <div className="alert alert-success" style={{ marginBottom: 12 }}>✅ Customer approved the estimate via link!</div>
                                                    <div style={{ display: 'flex', gap: 10 }}>
                                                        <button className="btn btn-success" onClick={approveEstimate}><RiCheckboxCircleLine /> Confirm Approval</button>
                                                    </div>
                                                </div>
                                            )}

                                            {linkStatus === 'Customer Rejected' && (
                                                <div>
                                                    <div className="alert alert-warning" style={{ marginBottom: 12 }}>⚠ Customer rejected the estimate via link.</div>
                                                    <button className="btn btn-danger" onClick={rejectEstimate}><RiCloseCircleLine /> Confirm Rejection</button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* SR Timeline */}
                        <div className="card" style={{ marginTop: 16 }}>
                            <div className="card-title" style={{ marginBottom: 16 }}>
                                <RiHistoryLine style={{ verticalAlign: 'middle', marginRight: 6 }} />SR Timeline
                            </div>
                            {selected.timeline?.map((event, i) => (
                                <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: 14, position: 'relative' }}>
                                    {i < selected.timeline.length - 1 && (
                                        <div style={{ position: 'absolute', left: 9, top: 24, bottom: 0, width: 2, background: 'var(--border)' }} />
                                    )}
                                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: i === selected.timeline.length - 1 ? 'var(--primary)' : 'var(--border)', flexShrink: 0, marginTop: 2 }} />
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{event.status}</div>
                                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{event.date} • {event.by}</div>
                                        {event.note && <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{event.note}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: 12, opacity: 0.3 }}>📋</div>
                            <div>Select a service request from the list to manage approval</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
