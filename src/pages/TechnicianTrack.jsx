import { useState } from 'react';
import { mockTechnicians, mockSRs } from '../services/mockData';
import { RiMapPinLine, RiUserLine, RiSettings4Line, RiTimeLine } from 'react-icons/ri';
import StatusBadge from '../components/common/StatusBadge';
import toast from 'react-hot-toast';

const STAGE_COLORS = {
    'available': '#16a34a',
    'assigned': '#0284c7',
    'busy': '#d97706',
    'unavailable': '#dc2626',
};

export default function TechnicianTrack() {
    const [assignments, setAssignments] = useState({});
    const [selected, setSelected] = useState(null);

    const unassignedSRs = mockSRs.filter(sr => !sr.assignedTech && !['Completed', 'Closed'].includes(sr.status));

    const techLoad = mockTechnicians.map(t => {
        const srList = mockSRs.filter(sr => sr.assignedTech === t.id || assignments[sr.id]?.techId === t.id);
        const activeCount = srList.filter(sr => sr.status === 'In Progress').length;
        const totalCount = t.activeJobs + Object.values(assignments).filter(a => a.techId === t.id).length;
        const availability = totalCount === 0 ? 'available' : totalCount < 3 ? 'assigned' : totalCount < 5 ? 'busy' : 'unavailable';
        return { ...t, srList, totalCount, availability };
    });

    const assignSR = (srId, techId) => {
        const sr = mockSRs.find(s => s.id === srId);
        const tech = mockTechnicians.find(t => t.id === techId);
        setAssignments(a => ({ ...a, [srId]: { techId, techName: tech.name } }));
        toast.success(`${sr.srNumber} assigned to ${tech.name}!`);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title"><RiMapPinLine style={{ verticalAlign: 'middle', marginRight: 8 }} />Technician Track</h1>
                    <p className="page-subtitle">Assignment matrix, job progress, and availability monitoring</p>
                </div>
            </div>

            {/* Technician Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16, marginBottom: 24 }}>
                {techLoad.map(tech => (
                    <div key={tech.id} className="card" style={{ cursor: 'pointer', borderLeft: `4px solid ${STAGE_COLORS[tech.availability]}` }}
                        onClick={() => setSelected(selected?.id === tech.id ? null : tech)}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#1A3C6E', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem' }}>{tech.name.charAt(0)}</div>
                                <div>
                                    <div style={{ fontWeight: 700 }}>{tech.name}</div>
                                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{tech.grade} • {tech.region}</div>
                                </div>
                            </div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: STAGE_COLORS[tech.availability], background: `${STAGE_COLORS[tech.availability]}20`, padding: '2px 8px', borderRadius: 12 }}>
                                {tech.availability.charAt(0).toUpperCase() + tech.availability.slice(1)}
                            </span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                            {tech.skills.map(s => <span key={s} style={{ fontSize: '0.68rem', background: 'var(--surface-2)', padding: '2px 8px', borderRadius: 8, color: 'var(--text-secondary)', fontWeight: 500 }}>{s}</span>)}
                        </div>
                        <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            <span><RiSettings4Line style={{ verticalAlign: 'middle' }} /> {tech.totalCount} active jobs</span>
                            <span>📞 {tech.phone}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Assignment Matrix */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
                {/* Unassigned SRs */}
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 14 }}>Unassigned Service Requests</div>
                    {unassignedSRs.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px 0' }}>✓ All SRs are assigned!</div>
                    ) : (
                        <table className="table">
                            <thead><tr><th>SR Number</th><th>Customer</th><th>Watch</th><th>Service Type</th><th>Assign To</th></tr></thead>
                            <tbody>
                                {unassignedSRs.map(sr => (
                                    <tr key={sr.id}>
                                        <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.78rem' }}>{sr.srNumber}</td>
                                        <td style={{ fontWeight: 600, fontSize: '0.83rem' }}>{sr.customer?.name}</td>
                                        <td style={{ fontSize: '0.83rem' }}>{sr.brand} {sr.model}</td>
                                        <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{sr.serviceType}</td>
                                        <td>
                                            {assignments[sr.id] ? (
                                                <span style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.82rem' }}>✓ {assignments[sr.id].techName}</span>
                                            ) : (
                                                <select className="form-select" style={{ fontSize: '0.78rem', padding: '4px 8px' }} value="" onChange={e => e.target.value && assignSR(sr.id, e.target.value)}>
                                                    <option value="">Assign tech…</option>
                                                    {techLoad.filter(t => t.availability !== 'unavailable').map(t => (
                                                        <option key={t.id} value={t.id}>{t.name} ({t.region}) — {t.totalCount} jobs</option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Technician Detail */}
                {selected ? (
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 4 }}>
                            <RiUserLine style={{ verticalAlign: 'middle', marginRight: 6 }} />{selected.name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 14 }}>{selected.grade} • {selected.region}</div>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 8 }}>Job Progress</div>
                        {mockSRs.filter(sr => sr.assignedTech === selected.id).length === 0 ? (
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>No jobs currently assigned</div>
                        ) : (
                            mockSRs.filter(sr => sr.assignedTech === selected.id).map(sr => (
                                <div key={sr.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                        <span style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--primary)' }}>{sr.srNumber}</span>
                                        <StatusBadge status={sr.status} size="sm" />
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{sr.brand} {sr.model} — {sr.serviceType}</div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: 8, opacity: 0.3 }}>👷</div>
                            <div>Click a technician card to view their jobs</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
