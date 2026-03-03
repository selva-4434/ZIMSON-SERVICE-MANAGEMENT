import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
    RiDashboardLine, RiFileList3Line, RiCheckboxCircleLine,
    RiSettings4Line, RiBuilding2Line, RiFileTextLine,
    RiLogoutBoxLine, RiHistoryLine, RiMenuLine,
    RiArrowDownSLine, RiReceiptLine, RiUser3Line,
    RiShoppingBag3Line, RiArrowLeftRightLine, RiTruckLine,
    RiBankLine, RiBarChartBoxLine, RiDatabase2Line,
    RiShoppingCart2Line, RiShieldCheckLine, RiGroupLine,
    RiStore2Line, RiExchangeLine, RiMapPinLine,
    RiAddBoxLine, RiUserStarLine, RiFlowChart,
    RiExchangeFundsLine
} from 'react-icons/ri';
import './Sidebar.css';

const ALL_ROLES = ['admin', 'agent', 'store', 'technician', 'ho', 'accounts', 'receptionist', 'hoUser'];

const NAV_GROUPS = [
    {
        label: 'Service',
        roles: ALL_ROLES,
        items: [
            { to: '/dashboard', icon: RiDashboardLine, label: 'Dashboard', roles: ALL_ROLES },
            { to: '/quick-bill', icon: RiReceiptLine, label: 'Quick Bill', roles: ['admin', 'agent', 'store', 'receptionist'] },
            { to: '/srf/new', icon: RiAddBoxLine, label: 'New SRF', roles: ['admin', 'agent', 'store', 'receptionist'] },
            { to: '/srf', icon: RiFileList3Line, label: 'Service Requests', roles: ['admin', 'agent', 'store', 'ho', 'technician'] },
            { to: '/estimate', icon: RiCheckboxCircleLine, label: 'Estimate & Approval', roles: ['admin', 'agent', 'store', 'ho'] },
            { to: '/invoice', icon: RiFileTextLine, label: 'Invoicing', roles: ['admin', 'agent', 'store', 'ho', 'accounts', 'hoUser'] },
        ],
    },
    {
        label: 'SR Workflow',
        roles: ['admin', 'agent', 'store', 'ho', 'technician', 'hoUser'],
        items: [
            { to: '/sr-transfer', icon: RiExchangeLine, label: 'SR Transfer', roles: ['admin', 'agent', 'store', 'ho', 'hoUser'] },
            { to: '/sr-received', icon: RiStore2Line, label: 'SR Received', roles: ['admin', 'agent', 'ho', 'hoUser'] },
            { to: '/technician-track', icon: RiMapPinLine, label: 'Technician Track', roles: ['admin', 'agent', 'ho', 'hoUser'] },
            { to: '/technician', icon: RiSettings4Line, label: 'Technician Panel', roles: ['admin', 'agent', 'technician'] },
            { to: '/ho-processing', icon: RiBuilding2Line, label: 'HO Processing', roles: ['admin', 'agent', 'ho', 'hoUser'] },
            { to: '/ho-user-panel', icon: RiFlowChart, label: 'HO User Panel', roles: ['admin', 'agent', 'hoUser'] },
        ],
    },
    {
        label: 'Customer',
        roles: ['admin', 'agent', 'store', 'receptionist', 'ho', 'hoUser'],
        items: [
            { to: '/customers', icon: RiUser3Line, label: 'Customer Management', roles: ['admin', 'agent', 'store', 'receptionist', 'ho', 'hoUser'] },
        ],
    },
    {
        label: 'Inventory',
        roles: ['admin', 'agent', 'store', 'ho', 'hoUser'],
        items: [
            { to: '/inventory/spares', icon: RiDatabase2Line, label: 'Spare Parts', roles: ['admin', 'agent', 'store', 'ho', 'hoUser'] },
            { to: '/inventory/inward', icon: RiTruckLine, label: 'Spare Inward', roles: ['admin', 'agent', 'store', 'ho', 'hoUser'] },
            { to: '/inventory/transfer', icon: RiArrowLeftRightLine, label: 'Spare Transfer', roles: ['admin', 'agent', 'store', 'ho', 'hoUser'] },
        ],
    },
    {
        label: 'Sale',
        roles: ['admin', 'agent', 'ho', 'hoUser'],
        items: [
            { to: '/sale/spare-inward', icon: RiTruckLine, label: 'Spare Inward', roles: ['admin', 'agent', 'ho', 'hoUser'] },
            { to: '/sale/spare-transfer', icon: RiExchangeFundsLine, label: 'Spare Transfer', roles: ['admin', 'agent', 'ho', 'hoUser'] },
        ],
    },
    {
        label: 'Purchase',
        roles: ['admin', 'agent', 'ho', 'accounts'],
        items: [
            { to: '/purchase', icon: RiShoppingCart2Line, label: 'Purchase Orders', roles: ['admin', 'agent', 'ho', 'accounts'] },
            { to: '/warranty', icon: RiShieldCheckLine, label: 'Warranty', roles: ['admin', 'agent', 'ho', 'store'] },
        ],
    },
    {
        label: 'Accounts',
        roles: ['admin', 'agent', 'accounts'],
        items: [
            { to: '/accounts', icon: RiBankLine, label: 'Accounts', roles: ['admin', 'agent', 'accounts'] },
        ],
    },
    {
        label: 'Config',
        roles: ['admin', 'agent'],
        items: [
            { to: '/master', icon: RiShoppingBag3Line, label: 'Master Data', roles: ['admin', 'agent'] },
            { to: '/reports', icon: RiBarChartBoxLine, label: 'Reports', roles: ['admin', 'agent', 'accounts'] },
        ],
    },
];

const ROLE_LABELS = {
    admin: 'HO Admin',
    agent: 'Agent',
    store: 'Store User',
    technician: 'Technician',
    ho: 'Manager',
    accounts: 'Accounts',
    receptionist: 'Receptionist',
    hoUser: 'HO User',
};

const ROLE_COLORS = {
    admin: '#1A3C6E',
    agent: '#b45309',
    store: '#0369a1',
    technician: '#7c3aed',
    ho: '#0891b2',
    accounts: '#16a34a',
    receptionist: '#d97706',
    hoUser: '#9333ea',
};

export default function Sidebar({ collapsed, onToggle }) {
    const { user, logout, hasRole } = useAuth();
    const navigate = useNavigate();
    const [openGroups, setOpenGroups] = useState({ Service: true, 'SR Workflow': true });

    const toggleGroup = (label) => setOpenGroups(g => ({ ...g, [label]: !g[label] }));
    const handleLogout = () => { logout(); navigate('/login'); };

    const visibleGroups = NAV_GROUPS.filter(g => hasRole(g.roles));

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            {/* Logo */}
            <div className="sidebar-logo">
                <div className="logo-mark">Z</div>
                {!collapsed && (
                    <div className="logo-text">
                        <span className="logo-title">ZIMSON</span>
                        <span className="logo-sub">Watch Service</span>
                    </div>
                )}
                <button className="sidebar-toggle" onClick={onToggle} title="Toggle sidebar">
                    <RiMenuLine />
                </button>
            </div>

            {/* User */}
            {!collapsed && user && (
                <div className="sidebar-user">
                    <div className="user-avatar" style={{ background: ROLE_COLORS[user.role] || '#1A3C6E' }}>
                        {user.role === 'agent' ? <RiUserStarLine size={16} /> : user.name?.charAt(0)}
                    </div>
                    <div className="user-info">
                        <div className="user-name">{user.name}</div>
                        <div className="user-role" style={{ color: ROLE_COLORS[user.role] }}>
                            {ROLE_LABELS[user.role] || user.role}
                            {user.role === 'agent' && <span style={{ marginLeft: 4, fontSize: '0.65rem', background: '#fef3c7', color: '#b45309', padding: '1px 5px', borderRadius: 4, fontWeight: 700 }}>SUPER</span>}
                        </div>
                    </div>
                </div>
            )}

            {/* Nav Groups */}
            <nav className="sidebar-nav">
                {visibleGroups.map(group => (
                    <div key={group.label} className="nav-group">
                        {!collapsed && (
                            <button className="nav-group-header" onClick={() => toggleGroup(group.label)}>
                                <span className="nav-section-label">{group.label}</span>
                                <RiArrowDownSLine className={`group-chevron ${openGroups[group.label] ? 'open' : ''}`} />
                            </button>
                        )}
                        <ul className={collapsed ? 'always-open' : openGroups[group.label] ? 'group-open' : 'group-closed'}>
                            {group.items.filter(item => hasRole(item.roles)).map(({ to, icon: Icon, label }) => (
                                <li key={to}>
                                    <NavLink
                                        to={to}
                                        end={to === '/srf' || to === '/accounts' || to === '/purchase' || to === '/master' || to === '/reports'}
                                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                                        title={collapsed ? label : undefined}
                                    >
                                        <Icon className="nav-icon" />
                                        {!collapsed && <span className="nav-label">{label}</span>}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Logout */}
            <div className="sidebar-footer">
                <button className="nav-item logout-btn" onClick={handleLogout} title={collapsed ? 'Logout' : undefined}>
                    <RiLogoutBoxLine className="nav-icon" />
                    {!collapsed && <span className="nav-label">Logout</span>}
                </button>
            </div>
        </aside>
    );
}
