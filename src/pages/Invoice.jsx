import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockSRs } from '../services/mockData';
import StatusBadge from '../components/common/StatusBadge';
import { RiPrinterLine, RiDownloadLine, RiKeyLine, RiCheckboxCircleLine, RiCloseLine } from 'react-icons/ri';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const COMPLETED_SRS = mockSRs.filter(s => s.status === 'Completed' || s.status === 'Closed');

export default function Invoice() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [selectedSR, setSelectedSR] = useState(id ? mockSRs.find(s => s.id === id) || COMPLETED_SRS[0] : null);
    const [paymentStatus, setPaymentStatus] = useState({});
    const [handoverOtp, setHandoverOtp] = useState('');
    const [srClosed, setSrClosed] = useState({});
    const [closingModal, setClosingModal] = useState(false);

    const getPayment = (sr) => paymentStatus[sr?.id] || sr?.paymentStatus || 'Pending';

    const handlePaymentChange = (status) => {
        setPaymentStatus(p => ({ ...p, [selectedSR.id]: status }));
        toast.success(`Payment status updated to ${status}`);
    };

    const handleCloseSR = () => {
        if (handoverOtp.length !== 6) { toast.error('Enter 6-digit handover OTP'); return; }
        setSrClosed(s => ({ ...s, [selectedSR.id]: true }));
        setClosingModal(false);
        toast.success(`SR ${selectedSR.srNumber} closed successfully!`);
    };

    const calcTax = (sr) => Math.round((sr.estimateAmount || 0) * 0.05);
    const calcTotal = (sr) => (sr.estimateAmount || 0) + calcTax(sr);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Invoicing & Payment</h1>
                    <p className="page-subtitle">Generate invoices and close service requests</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
                {/* SR List */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.9rem' }}>
                        Completed SRs
                    </div>
                    {COMPLETED_SRS.map(sr => (
                        <div key={sr.id} onClick={() => setSelectedSR(sr)}
                            style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer', background: selectedSR?.id === sr.id ? 'var(--primary-50)' : 'transparent', transition: 'background 0.15s' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--primary)' }}>{sr.srNumber}</span>
                                <span className={`badge ${getPayment(sr) === 'Paid' ? 'badge-paid' : 'badge-unpaid'}`}>{getPayment(sr)}</span>
                            </div>
                            <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{sr.customer?.name}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>₹{calcTotal(sr).toLocaleString('en-IN')}</div>
                            {srClosed[sr.id] && <span className="badge badge-closed" style={{ marginTop: 4 }}>Closed</span>}
                        </div>
                    ))}
                </div>

                {/* Invoice */}
                {selectedSR ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {/* Invoice Preview */}
                        <div className="card" id="invoice-preview">
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, paddingBottom: 20, borderBottom: '2px solid var(--border)' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                                        <div style={{ width: 36, height: 36, background: 'var(--primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '1rem' }}>Z</div>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>ZIMSON WATCHES</div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Authorised Service Centre</div>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                        42, Anna Nagar, Coimbatore - 641001<br />
                                        GSTIN: 33AABCZ1234M1Z5 | Tel: +91 422 234 5678
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>INVOICE</div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                        <div><strong>SR #:</strong> {selectedSR.srNumber}</div>
                                        <div><strong>Date:</strong> {format(new Date(), 'dd MMM yyyy')}</div>
                                        <div><strong>Region:</strong> {selectedSR.region}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Customer & Watch */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                <div>
                                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>Bill To</div>
                                    <div style={{ fontWeight: 700 }}>{selectedSR.customer?.name}</div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{selectedSR.customer?.phone}</div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{selectedSR.customer?.email}</div>
                                    {selectedSR.customer?.type === 'B2B' && (
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>GSTIN: {selectedSR.customer?.gstin}</div>
                                    )}
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 8 }}>Watch Details</div>
                                    <div style={{ fontWeight: 700 }}>{selectedSR.brand} {selectedSR.model}</div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Serial: {selectedSR.serial}</div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Service: {selectedSR.serviceType}</div>
                                </div>
                            </div>

                            {/* Line Items */}
                            <div className="table-wrapper" style={{ marginBottom: 16 }}>
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Description</th>
                                            <th style={{ textAlign: 'center' }}>Qty</th>
                                            <th style={{ textAlign: 'right' }}>Rate (₹)</th>
                                            <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>1</td>
                                            <td>Labour Charges — {selectedSR.serviceType}</td>
                                            <td style={{ textAlign: 'center' }}>1</td>
                                            <td style={{ textAlign: 'right' }}>{Math.round(selectedSR.estimateAmount * 0.6).toLocaleString('en-IN')}</td>
                                            <td style={{ textAlign: 'right', fontWeight: 700 }}>{Math.round(selectedSR.estimateAmount * 0.6).toLocaleString('en-IN')}</td>
                                        </tr>
                                        {selectedSR.spareParts?.map((p, i) => (
                                            <tr key={i}>
                                                <td>{i + 2}</td>
                                                <td>{p.name}</td>
                                                <td style={{ textAlign: 'center' }}>{p.qty}</td>
                                                <td style={{ textAlign: 'right' }}>{p.rate.toLocaleString('en-IN')}</td>
                                                <td style={{ textAlign: 'right', fontWeight: 700 }}>{(p.rate * p.qty).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr style={{ background: 'var(--surface-2)' }}>
                                            <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Subtotal</td>
                                            <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{selectedSR.estimateAmount?.toLocaleString('en-IN')}</td>
                                        </tr>
                                        <tr style={{ background: 'var(--surface-2)' }}>
                                            <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>GST (5%)</td>
                                            <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{calcTax(selectedSR).toLocaleString('en-IN')}</td>
                                        </tr>
                                        <tr style={{ background: 'var(--primary-50)' }}>
                                            <td colSpan={4} style={{ textAlign: 'right', fontWeight: 800, fontSize: '1rem', color: 'var(--primary)' }}>TOTAL</td>
                                            <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>₹{calcTotal(selectedSR).toLocaleString('en-IN')}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>

                            {/* Footer */}
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                                <span>Thank you for choosing Zimson Watch Service!</span>
                                <span>Warranty: 6 months on parts & labour</span>
                            </div>
                        </div>

                        {/* Payment & Actions */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            {/* Payment */}
                            <div className="card">
                                <div className="card-title" style={{ marginBottom: 14 }}>Payment Status</div>
                                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                                    {['Paid', 'Pending', 'Partial'].map(s => (
                                        <button key={s}
                                            className={`btn btn-sm ${getPayment(selectedSR) === s ? (s === 'Paid' ? 'btn-success' : s === 'Pending' ? 'btn-danger' : 'btn-primary') : 'btn-ghost'}`}
                                            onClick={() => handlePaymentChange(s)}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                                <div className={`alert ${getPayment(selectedSR) === 'Paid' ? 'alert-success' : 'alert-warning'}`}>
                                    Payment: <strong>{getPayment(selectedSR)}</strong> — ₹{calcTotal(selectedSR).toLocaleString('en-IN')}
                                </div>
                                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                                    <button className="btn btn-ghost btn-sm" onClick={() => window.print()}><RiPrinterLine /> Print</button>
                                    <button className="btn btn-ghost btn-sm" onClick={() => toast.success('Invoice downloaded!')}><RiDownloadLine /> Download</button>
                                </div>
                            </div>

                            {/* Close SR */}
                            <div className="card">
                                <div className="card-title" style={{ marginBottom: 14 }}><RiKeyLine style={{ verticalAlign: 'middle', marginRight: 6 }} />Close SR</div>
                                {srClosed[selectedSR.id] ? (
                                    <div className="alert alert-success">
                                        <RiCheckboxCircleLine style={{ fontSize: '1.1rem' }} />
                                        <div><strong>SR CLOSED</strong><br /><span style={{ fontSize: '0.78rem' }}>Watch successfully returned to customer.</span></div>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                                            Enter the 6-digit OTP sent to the customer for physical watch handover verification.
                                        </div>
                                        <input className="form-input" placeholder="6-digit handover OTP" maxLength={6}
                                            value={handoverOtp} onChange={e => setHandoverOtp(e.target.value)} style={{ marginBottom: 10, letterSpacing: '0.2em', fontWeight: 700 }} />
                                        <button className="btn btn-danger w-full" onClick={() => setClosingModal(true)} disabled={getPayment(selectedSR) !== 'Paid'}>
                                            Close SR & Return Watch
                                        </button>
                                        {getPayment(selectedSR) !== 'Paid' && (
                                            <div className="form-hint" style={{ marginTop: 6 }}>Payment must be Paid before closing SR.</div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: 12, opacity: 0.3 }}>🧾</div>
                            <div style={{ fontWeight: 600 }}>Select a completed SR</div>
                            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>to view invoice and process payment</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Close SR Confirm Modal */}
            {closingModal && (
                <div className="modal-overlay" onClick={() => setClosingModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
                        <div className="modal-header">
                            <div className="modal-title">Confirm SR Closure</div>
                            <button className="modal-close" onClick={() => setClosingModal(false)}><RiCloseLine /></button>
                        </div>
                        <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                            This action is <strong>irreversible</strong>. The SR will be permanently closed and the watch will be marked as returned.
                        </div>
                        <div style={{ fontSize: '0.85rem', marginBottom: 16 }}>
                            <strong>SR:</strong> {selectedSR?.srNumber}<br />
                            <strong>Customer:</strong> {selectedSR?.customer?.name}<br />
                            <strong>Total Collected:</strong> ₹{calcTotal(selectedSR).toLocaleString('en-IN')}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setClosingModal(false)}>Cancel</button>
                            <button className="btn btn-danger" onClick={handleCloseSR}>Confirm & Close SR</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
