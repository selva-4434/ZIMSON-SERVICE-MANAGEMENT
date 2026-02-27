import { useState } from 'react';
import { mockSRs, mockTechnicians, REGIONS } from '../services/mockData';
import StatusBadge from '../components/common/StatusBadge';
import { RiBuilding2Line, RiUserStarLine, RiArrowLeftRightLine, RiCheckboxCircleLine, RiKeyLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const HO_SRS = mockSRs.filter(s => s.status !== 'Closed');

export default function HOProcessing() {
    const [selected, setSelected] = useState(null);
    const [assignments, setAssignments] = useState({});
    const [qcStatus, setQcStatus] = useState({});
    const [transferModal, setTransferModal] = useState(false);
    const [transferRegion, setTransferRegion] = useState('');
    const [handoverOtp, setHandoverOtp] = useState('');
    const [handoverDone, setHandoverDone] = useState({});
    const [techFilter, setTechFilter] = useState('Grade A');

    const filteredTechs = mockTechnicians.filter(t => t.grade === techFilter);

    const assignTech = (tech) => {
        setAssignments(a => ({ ...a, [selected.id]: tech }));
        toast.success(`${tech.name} assigned to ${selected.srNumber}`);
    };

    const handleTransfer = () => {
        if (!transferRegion) { toast.error('Select a region'); return; }
        setTransferModal(false);
        toast.success(`${selected.srNumber} transferred to ${transferRegion} HO!`);
    };

    const handleHandover = () => {
        if (handoverOtp.length !== 6) { toast.error('Enter 6-digit OTP'); return; }
        setHandoverDone(h => ({ ...h, [selected.id]: true }));
        toast.success('Watch handed over to customer successfully!');
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">HO Processing</h1>
                    <p className="page-subtitle">Head Office — receive watches, assign technicians, quality check, handover</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 20, alignItems: 'start' }}>
                {/* Queue */}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.9rem' }}>
                        Incoming Watch Queue ({HO_SRS.length})
                    </div>
                    {HO_SRS.map(sr => (
                        <div key={sr.id}
                            onClick={() => setSelected(sr)}
                            style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)', cursor: 'pointer', background: selected?.id === sr.id ? 'var(--primary-50)' : 'transparent', transition: 'background 0.15s' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--primary)' }}>{sr.srNumber}</span>
                                <StatusBadge status={sr.status} size="sm" />
                            </div>
                            <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{sr.brand} {sr.model}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{sr.customer?.name} • {sr.region}</div>
                            {assignments[sr.id] && (
                                <div style={{ marginTop: 6 }}>
                                    <span className="badge badge-inprogress" style={{ fontSize: '0.68rem' }}>Tech: {assignments[sr.id].name}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Detail */}
                {selected ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {/* Watch Info */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <div className="card-title">{selected.srNumber}</div>
                                    <div className="card-subtitle">{selected.brand} {selected.model} • {selected.region}</div>
                                </div>
                                <StatusBadge status={selected.status} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                {[['Customer', selected.customer?.name], ['Phone', selected.customer?.phone], ['Estimate', `₹${selected.estimateAmount?.toLocaleString('en-IN')}`],
                                ['Service Type', selected.serviceType], ['Customer Type', selected.customer?.type], ['Created', selected.createdAt]
                                ].map(([k, v]) => (
                                    <div key={k} style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px' }}>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{k}</div>
                                        <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 2 }}>{v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Assign Technician */}
                        <div className="card">
                            <div className="card-header">
                                <div className="card-title"><RiUserStarLine style={{ verticalAlign: 'middle', marginRight: 6 }} />Assign Technician</div>
                                <div className="tab-list">
                                    {['Grade A', 'Grade B', 'Grade C'].map(g => (
                                        <button key={g} className={`tab-pill ${techFilter === g ? 'active' : ''}`} onClick={() => setTechFilter(g)}>{g}</button>
                                    ))}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {filteredTechs.map(t => (
                                    <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: assignments[selected.id]?.id === t.id ? 'var(--primary-50)' : 'var(--surface-2)', borderRadius: 10, border: `1.5px solid ${assignments[selected.id]?.id === t.id ? 'var(--primary)' : 'transparent'}` }}>
                                        <div>
                                            <div style={{ fontWeight: 700 }}>{t.name}</div>
                                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{t.region} • {t.activeJobs} active jobs • {t.grade}</div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                            <span className={`badge ${t.available ? 'badge-approved' : 'badge-rejected'}`}>{t.available ? 'Available' : 'Busy'}</span>
                                            <button className={`btn btn-sm ${assignments[selected.id]?.id === t.id ? 'btn-success' : 'btn-secondary'}`} onClick={() => assignTech(t)} disabled={!t.available}>
                                                {assignments[selected.id]?.id === t.id ? <><RiCheckboxCircleLine /> Assigned</> : 'Assign'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quality Check */}
                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">Quality Check Status</div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {['Passed', 'Failed', 'Re-check'].map(s => (
                                        <button key={s}
                                            className={`btn btn-sm ${qcStatus[selected.id] === s ? (s === 'Passed' ? 'btn-success' : s === 'Failed' ? 'btn-danger' : 'btn-primary') : 'btn-ghost'}`}
                                            onClick={() => { setQcStatus(q => ({ ...q, [selected.id]: s })); toast.success(`QC: ${s}`); }}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {qcStatus[selected.id] && (
                                <div className={`alert ${qcStatus[selected.id] === 'Passed' ? 'alert-success' : 'alert-danger'}`}>
                                    QC Status: <strong>{qcStatus[selected.id]}</strong>
                                </div>
                            )}
                        </div>

                        {/* Transfer + Handover */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            {/* Transfer */}
                            <div className="card">
                                <div className="card-title" style={{ marginBottom: 12 }}><RiArrowLeftRightLine style={{ verticalAlign: 'middle', marginRight: 6 }} />Transfer to Region</div>
                                {!transferModal ? (
                                    <button className="btn btn-outline w-full" onClick={() => setTransferModal(true)}>Transfer to Another HO</button>
                                ) : (
                                    <>
                                        <select className="form-select" style={{ marginBottom: 10 }} value={transferRegion} onChange={e => setTransferRegion(e.target.value)}>
                                            <option value="">Select region</option>
                                            {REGIONS.filter(r => r !== selected.region).map(r => <option key={r}>{r}</option>)}
                                        </select>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className="btn btn-ghost btn-sm" onClick={() => setTransferModal(false)}>Cancel</button>
                                            <button className="btn btn-primary btn-sm" onClick={handleTransfer}>Transfer</button>
                                        </div>
                                    </>
                                )}
                            </div>
                            {/* Handover */}
                            <div className="card">
                                <div className="card-title" style={{ marginBottom: 12 }}><RiKeyLine style={{ verticalAlign: 'middle', marginRight: 6 }} />Watch Handover OTP</div>
                                {!handoverDone[selected.id] ? (
                                    <>
                                        <input className="form-input" placeholder="6-digit handover OTP" maxLength={6}
                                            value={handoverOtp} onChange={e => setHandoverOtp(e.target.value)} style={{ marginBottom: 10 }} />
                                        <button className="btn btn-success w-full" onClick={handleHandover}>Confirm Handover</button>
                                    </>
                                ) : (
                                    <div className="alert alert-success">✅ Watch handed over to customer!</div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <RiBuilding2Line style={{ fontSize: '3rem', opacity: 0.3, marginBottom: 12 }} />
                            <div style={{ fontWeight: 600 }}>Select an SR from the queue</div>
                            <div style={{ fontSize: '0.82rem', marginTop: 4 }}>to assign, transfer, or handover</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
