import { useState } from 'react';
import {
    RiArrowLeftLine, RiPrinterLine, RiCheckboxCircleLine,
    RiSaveLine, RiFileTextLine
} from 'react-icons/ri';
import toast from 'react-hot-toast';

/* ── Watch Condition Components ───────────────────────────────── */
const CONDITION_COMPONENTS = [
    'Case/Bezel', 'Glass/Crystal', 'Strap/Bracelet', 'Dial',
    'Hands', 'Crown/Pushers', 'Back Case', 'Movement',
    'Water Resistance', 'Battery/Power Reserve',
];

const CONDITION_OPTIONS = ['OK', 'SCRATCHES', 'BROKEN', 'MISSING', 'MINOR SCRATCHES', 'FINGER PRINTS', 'FUNCTIONAL', 'NA', 'CRACK', 'LINK MISSING AND BROKEN', 'DEFECTIVE'];

/* ── Suggested Repairs ───────────────────────────────────────── */
const REPAIR_ITEMS = [
    'Movement Overhaul',
    'Polishing (Case/Bracelet)',
    'Replace Water Resistant Kit',
    'Water Resistance Test',
    'Replace Case Bezel',
    'Replace Crown/Stem',
    'Replace Glass/Crystal',
    'Replace Dial/Hands',
    'Strap/Bracelet Replacement',
    'Other (Specify)',
];

/* ── Terms & Conditions ──────────────────────────────────────── */
const TERMS = [
    'The estimation provided is an approximate cost. Final cost may vary based on the actual condition of the watch.',
    'Customer approval is required before initiating the service.',
    'Additional faults discovered during servicing will be informed with revised cost if required.',
    'The customer must collect the watch within 30 days of service completion. After that, storage charges may apply.',
    'All replaced parts will be discarded unless explicitly requested by the customer at the time of submission.',
    'A standard functional warranty of 24 months is applicable only for serviced components. Water resistance is not guaranteed unless specified.',
    'We are not responsible for any pre-existing damage that becomes evident during the service process.',
    'This document is computer-generated and does not require a signature.',
];

const sty = {
    doc: {
        background: '#fff', borderRadius: 14, padding: '40px 48px', maxWidth: 900, margin: '0 auto',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)', fontFamily: "'Inter', 'Segoe UI', sans-serif",
        color: '#1e293b', border: '1px solid #e2e8f0',
    },
    header: {
        textAlign: 'center', marginBottom: 28, borderBottom: '3px solid #1e3a5f', paddingBottom: 20,
    },
    companyName: {
        fontSize: '1.4rem', fontWeight: 800, color: '#1e3a5f', letterSpacing: '0.04em', marginBottom: 4,
    },
    companyAddr: {
        fontSize: '0.78rem', color: '#64748b', marginBottom: 10,
    },
    docTitle: {
        fontSize: '1rem', fontWeight: 700, color: '#1e3a5f', textTransform: 'uppercase',
        letterSpacing: '0.06em', background: '#f0f4f8', padding: '8px 16px', borderRadius: 6,
        display: 'inline-block',
    },
    sectionTitle: {
        fontSize: '0.88rem', fontWeight: 700, color: '#1e3a5f', marginBottom: 12, marginTop: 28,
        borderBottom: '2px solid #e2e8f0', paddingBottom: 6,
    },
    table: {
        width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', marginBottom: 16,
    },
    th: {
        background: '#f0f4f8', border: '1px solid #cbd5e1', padding: '8px 12px',
        textAlign: 'left', fontWeight: 700, color: '#334155', fontSize: '0.76rem',
    },
    td: {
        border: '1px solid #cbd5e1', padding: '6px 12px', verticalAlign: 'top',
    },
    input: {
        border: '1px solid #e2e8f0', borderRadius: 6, padding: '6px 10px', fontSize: '0.8rem',
        width: '100%', background: '#fafbfc', transition: 'border 0.2s',
        outline: 'none', boxSizing: 'border-box',
    },
    textarea: {
        border: '1px solid #e2e8f0', borderRadius: 6, padding: '8px 10px', fontSize: '0.8rem',
        width: '100%', background: '#fafbfc', resize: 'vertical', minHeight: 60,
        outline: 'none', boxSizing: 'border-box',
    },
    gridRow: {
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 10,
    },
    label: {
        fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: 4,
        textTransform: 'uppercase', letterSpacing: '0.03em',
    },
    repairSelect: {
        border: '1px solid #e2e8f0', borderRadius: 6, padding: '5px 8px', fontSize: '0.78rem',
        background: '#fafbfc', cursor: 'pointer', outline: 'none',
    },
    totalRow: {
        background: '#1e3a5f', color: '#fff', fontWeight: 700,
    },
};

export default function BrandServiceEstimation({ sr, onBack, onSubmit }) {
    const today = new Date().toISOString().split('T')[0];

    const [form, setForm] = useState({
        grfNo: sr?.srNumber?.replace(/\//g, '') || 'ZKC2512001',
        brand: sr?.brand || '',
        modelNo: sr?.model || '',
        serialNumber: '',
        brandServiceRefNo: 'NA',
        dateOfEstimation: today,
        expectedCompletionDate: '',
        expectedCompletionNotes: '4-6 weeks after confirmation',
    });

    // Condition observations
    const [conditions, setConditions] = useState(
        CONDITION_COMPONENTS.reduce((acc, c) => ({ ...acc, [c]: { condition: '', notes: '' } }), {})
    );
    const [additionalNotes, setAdditionalNotes] = useState('');

    // Repairs
    const [repairs, setRepairs] = useState(
        REPAIR_ITEMS.reduce((acc, r) => ({ ...acc, [r]: { required: '', remarks: '' } }), {})
    );

    // Cost Breakdown
    const [mandatoryCost, setMandatoryCost] = useState({
        description: '', amount: '', spareParts: '', spareAmount: '',
    });
    const [optionalCost, setOptionalCost] = useState({
        description: '', amount: '',
    });

    // Signatures
    const [customerSignDate, setCustomerSignDate] = useState(today);
    const [authorizedPersonnel, setAuthorizedPersonnel] = useState('');

    const mandatoryTotal = Number(mandatoryCost.amount || 0) + Number(mandatoryCost.spareAmount || 0);
    const optionalTotal = Number(optionalCost.amount || 0);
    const grandTotal = mandatoryTotal + optionalTotal;
    const gstAmount = grandTotal * 0.18;
    const totalWithGst = grandTotal + gstAmount;

    const handleSave = () => {
        toast.success('Watch Observation & Service Estimation saved!');
        if (onSubmit) onSubmit({ form, conditions, repairs, mandatoryCost, optionalCost, totalWithGst });
    };

    const handlePrint = () => {
        window.print();
    };

    const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));

    return (
        <div>
            {/* Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <button className="btn btn-ghost" onClick={onBack}>
                    <RiArrowLeftLine /> Back to Estimate Decision
                </button>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-ghost" onClick={handlePrint}>
                        <RiPrinterLine /> Print
                    </button>
                    <button className="btn btn-primary" onClick={handleSave}>
                        <RiSaveLine /> Save & Submit
                    </button>
                </div>
            </div>

            {/* Document */}
            <div style={sty.doc} className="print-doc">
                {/* ── Header ── */}
                <div style={sty.header}>
                    <div style={sty.companyName}>ZIMSON TIMES PVT LTD</div>
                    <div style={sty.companyAddr}>No.347, Oppanakara Street, Coimbatore - 641001</div>
                    <div style={sty.docTitle}>
                        <RiFileTextLine style={{ verticalAlign: 'middle', marginRight: 6 }} />
                        Watch Observation & Service Estimation
                    </div>
                </div>

                {/* ── Customer & Watch Details ── */}
                <div style={sty.sectionTitle}>Customer & Watch Details</div>
                <div style={sty.gridRow}>
                    <div>
                        <div style={sty.label}>GRF No</div>
                        <input style={sty.input} value={form.grfNo} onChange={e => setField('grfNo', e.target.value)} />
                    </div>
                    <div>
                        <div style={sty.label}>Brand</div>
                        <input style={sty.input} value={form.brand} onChange={e => setField('brand', e.target.value)} />
                    </div>
                </div>
                <div style={sty.gridRow}>
                    <div>
                        <div style={sty.label}>Model</div>
                        <input style={sty.input} value={form.modelNo} onChange={e => setField('modelNo', e.target.value)} />
                    </div>
                    <div>
                        <div style={sty.label}>Serial Number</div>
                        <input style={sty.input} value={form.serialNumber} onChange={e => setField('serialNumber', e.target.value)} placeholder="Enter serial number" />
                    </div>
                </div>
                <div style={sty.gridRow}>
                    <div>
                        <div style={sty.label}>Date of Estimation</div>
                        <input type="date" style={sty.input} value={form.dateOfEstimation} onChange={e => setField('dateOfEstimation', e.target.value)} />
                    </div>
                    <div>
                        <div style={sty.label}>Brand Service Ref. No</div>
                        <input style={sty.input} value={form.brandServiceRefNo} onChange={e => setField('brandServiceRefNo', e.target.value)} />
                    </div>
                </div>
                <div style={sty.gridRow}>
                    <div>
                        <div style={sty.label}>Expected Service Completion Date</div>
                        <input type="date" style={sty.input} value={form.expectedCompletionDate} onChange={e => setField('expectedCompletionDate', e.target.value)} />
                    </div>
                    <div>
                        <div style={sty.label}>Completion Notes</div>
                        <input style={sty.input} value={form.expectedCompletionNotes} onChange={e => setField('expectedCompletionNotes', e.target.value)} />
                    </div>
                </div>

                {/* ── Watch Condition / Observation ── */}
                <div style={sty.sectionTitle}>Watch Condition / Observation</div>
                <table style={sty.table}>
                    <thead>
                        <tr>
                            <th style={{ ...sty.th, width: '28%' }}>Component</th>
                            <th style={{ ...sty.th, width: '40%' }}>Condition / Observation</th>
                            <th style={sty.th}>Additional Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {CONDITION_COMPONENTS.map(comp => (
                            <tr key={comp}>
                                <td style={{ ...sty.td, fontWeight: 600, fontSize: '0.78rem' }}>{comp}</td>
                                <td style={sty.td}>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <select style={{ ...sty.repairSelect, flex: 1 }}
                                            value={conditions[comp]?.condition || ''}
                                            onChange={e => setConditions(c => ({
                                                ...c, [comp]: { ...c[comp], condition: e.target.value }
                                            }))}>
                                            <option value="">Select...</option>
                                            {CONDITION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                                        </select>
                                        <input style={{ ...sty.input, flex: 1, fontSize: '0.76rem' }}
                                            placeholder="Or type custom..."
                                            value={conditions[comp]?.notes || ''}
                                            onChange={e => setConditions(c => ({
                                                ...c, [comp]: { ...c[comp], notes: e.target.value }
                                            }))} />
                                    </div>
                                </td>
                                <td style={sty.td}>
                                    <input style={{ ...sty.input, fontSize: '0.76rem' }} placeholder="—"
                                        value={conditions[comp]?.extra || ''}
                                        onChange={e => setConditions(c => ({
                                            ...c, [comp]: { ...c[comp], extra: e.target.value }
                                        }))} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div style={{ marginBottom: 16 }}>
                    <div style={sty.label}>Additional Notes</div>
                    <textarea style={sty.textarea} rows={3}
                        placeholder="E.g. CRACK IN CERAMIC CASE, CRYSTAL MISSING, NOTED LINKS BROKEN AND DEFECTIVE CROWN STEM BECAUSE OF IMPACT"
                        value={additionalNotes} onChange={e => setAdditionalNotes(e.target.value)} />
                </div>

                {/* ── Suggested Repairs ── */}
                <div style={sty.sectionTitle}>Suggested Repairs</div>
                <table style={sty.table}>
                    <thead>
                        <tr>
                            <th style={{ ...sty.th, width: '35%' }}>Repair / Service Item</th>
                            <th style={{ ...sty.th, width: '25%' }}>Required?</th>
                            <th style={sty.th}>Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {REPAIR_ITEMS.map(item => (
                            <tr key={item}>
                                <td style={{ ...sty.td, fontWeight: 600, fontSize: '0.78rem' }}>{item}</td>
                                <td style={sty.td}>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        {['YES', 'NO', 'REQUIRED', 'NOT REQUIRED'].map(opt => (
                                            <button key={opt} type="button"
                                                onClick={() => setRepairs(r => ({
                                                    ...r, [item]: { ...r[item], required: opt }
                                                }))}
                                                style={{
                                                    padding: '3px 8px', borderRadius: 4, fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer',
                                                    border: repairs[item]?.required === opt ? '2px solid #1e3a5f' : '1px solid #e2e8f0',
                                                    background: repairs[item]?.required === opt
                                                        ? (opt === 'YES' || opt === 'REQUIRED' ? '#dcfce7' : '#fef2f2')
                                                        : '#fff',
                                                    color: repairs[item]?.required === opt
                                                        ? (opt === 'YES' || opt === 'REQUIRED' ? '#166534' : '#991b1b')
                                                        : '#64748b',
                                                    transition: 'all 0.15s',
                                                }}>
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                </td>
                                <td style={sty.td}>
                                    <input style={{ ...sty.input, fontSize: '0.76rem' }}
                                        placeholder="E.g. BEZEL REPLACEMENT, PARTIAL SERVICE…"
                                        value={repairs[item]?.remarks || ''}
                                        onChange={e => setRepairs(r => ({
                                            ...r, [item]: { ...r[item], remarks: e.target.value }
                                        }))} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* ── Service Cost Breakdown ── */}
                <div style={sty.sectionTitle}>Service Cost Breakdown</div>

                {/* Mandatory Repair (A) */}
                <div style={{ marginBottom: 6, fontWeight: 700, fontSize: '0.82rem', color: '#1e3a5f' }}>Mandatory Repair (A)</div>
                <table style={sty.table}>
                    <thead>
                        <tr>
                            <th style={sty.th}>Description</th>
                            <th style={{ ...sty.th, width: '25%' }}>Amount (INR)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style={sty.td}>
                                <input style={sty.input} placeholder="E.g. PARTIAL SERVICE"
                                    value={mandatoryCost.description} onChange={e => setMandatoryCost(c => ({ ...c, description: e.target.value }))} />
                            </td>
                            <td style={sty.td}>
                                <input type="number" style={{ ...sty.input, textAlign: 'right', fontWeight: 700 }} placeholder="0.00"
                                    value={mandatoryCost.amount} onChange={e => setMandatoryCost(c => ({ ...c, amount: e.target.value }))} />
                            </td>
                        </tr>
                        <tr>
                            <td style={sty.td}>
                                <div style={sty.label}>Spare Parts</div>
                                <input style={sty.input} placeholder="E.g. CASE SET / CRYSTAL / CROWN STEM / ADDITIONAL LINKS"
                                    value={mandatoryCost.spareParts} onChange={e => setMandatoryCost(c => ({ ...c, spareParts: e.target.value }))} />
                            </td>
                            <td style={sty.td}>
                                <input type="number" style={{ ...sty.input, textAlign: 'right', fontWeight: 700 }} placeholder="0.00"
                                    value={mandatoryCost.spareAmount} onChange={e => setMandatoryCost(c => ({ ...c, spareAmount: e.target.value }))} />
                            </td>
                        </tr>
                        <tr>
                            <td style={{ ...sty.td, fontWeight: 700, textAlign: 'right', background: '#f0f4f8' }}>TOTAL (A)</td>
                            <td style={{ ...sty.td, fontWeight: 800, textAlign: 'right', background: '#f0f4f8', fontSize: '0.9rem' }}>
                                ₹{mandatoryTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </td>
                        </tr>
                    </tbody>
                </table>

                {/* Optional Repair (B) */}
                <div style={{ marginBottom: 6, fontWeight: 700, fontSize: '0.82rem', color: '#1e3a5f' }}>Optional Repair (B)</div>
                <table style={sty.table}>
                    <thead>
                        <tr>
                            <th style={sty.th}>Description</th>
                            <th style={{ ...sty.th, width: '25%' }}>Amount (INR)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style={sty.td}>
                                <input style={sty.input} placeholder="Optional repair description"
                                    value={optionalCost.description} onChange={e => setOptionalCost(c => ({ ...c, description: e.target.value }))} />
                            </td>
                            <td style={sty.td}>
                                <input type="number" style={{ ...sty.input, textAlign: 'right', fontWeight: 700 }} placeholder="0.00"
                                    value={optionalCost.amount} onChange={e => setOptionalCost(c => ({ ...c, amount: e.target.value }))} />
                            </td>
                        </tr>
                        <tr>
                            <td style={{ ...sty.td, fontWeight: 700, textAlign: 'right', background: '#f0f4f8' }}>TOTAL (B)</td>
                            <td style={{ ...sty.td, fontWeight: 800, textAlign: 'right', background: '#f0f4f8', fontSize: '0.9rem' }}>
                                ₹{optionalTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </td>
                        </tr>
                    </tbody>
                </table>

                {/* Grand Total */}
                <table style={{ ...sty.table, marginTop: -8 }}>
                    <tbody>
                        <tr style={sty.totalRow}>
                            <td style={{ ...sty.td, borderColor: '#1e3a5f', textAlign: 'right', padding: '12px 16px' }}>
                                Total Estimated Cost (A+B) Inclusive GST 18%
                            </td>
                            <td style={{ ...sty.td, borderColor: '#1e3a5f', textAlign: 'right', padding: '12px 16px', width: '25%', fontSize: '1.1rem' }}>
                                ₹{totalWithGst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#64748b', fontStyle: 'italic', marginBottom: 20 }}>
                    {totalWithGst > 0 ? `Rupees ${numberToWords(Math.round(totalWithGst))} Only` : '—'}
                </div>

                {/* ── Terms and Conditions ── */}
                <div style={sty.sectionTitle}>Terms and Conditions</div>
                <ol style={{ fontSize: '0.76rem', color: '#475569', paddingLeft: 20, lineHeight: 1.7, marginBottom: 24 }}>
                    {TERMS.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}
                </ol>

                {/* ── Signatures ── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 32, paddingTop: 20, borderTop: '2px solid #e2e8f0' }}>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 8, color: '#1e3a5f' }}>Customer Signature</div>
                        <div style={{ borderBottom: '1px solid #cbd5e1', height: 40, marginBottom: 8 }}></div>
                        <div style={sty.label}>Date</div>
                        <input type="date" style={{ ...sty.input, maxWidth: 200 }} value={customerSignDate} onChange={e => setCustomerSignDate(e.target.value)} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 8, color: '#1e3a5f' }}>Authorized Personnel</div>
                        <input style={sty.input} placeholder="Name of authorized personnel"
                            value={authorizedPersonnel} onChange={e => setAuthorizedPersonnel(e.target.value)} />
                        <div style={{ borderBottom: '1px solid #cbd5e1', height: 40, marginTop: 8 }}></div>
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button className="btn btn-ghost" onClick={onBack}>
                    <RiArrowLeftLine /> Cancel
                </button>
                <button className="btn btn-primary" onClick={handleSave}>
                    <RiCheckboxCircleLine /> Submit Estimation
                </button>
            </div>
        </div>
    );
}

/* ── Helper: Number to Words ─────────────────────────────────── */
function numberToWords(num) {
    if (num === 0) return 'Zero';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function convert(n) {
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
        if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + convert(n % 100) : '');
        if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
        if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
        return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
    }
    return convert(num);
}
