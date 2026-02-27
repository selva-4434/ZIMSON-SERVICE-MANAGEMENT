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
    RiAddBoxLine
} from 'react-icons/ri';
import './Sidebar.css';

const NAV_GROUPS = [
    {
        label: 'Service',
        roles: ['admin', 'store', 'technician', 'ho', 'accounts', 'receptionist', 'captain'],
        items: [
            { to: '/dashboard', icon: RiDashboardLine, label: 'Dashboard', roles: ['admin', 'store', 'technician', 'ho', 'accounts', 'receptionist', 'captain'] },
            { to: '/quick-bill', icon: RiReceiptLine, label: 'Quick Bill', roles: ['admin', 'store', 'receptionist'] },
            { to: '/srf/new', icon: RiAddBoxLine, label: 'New SRF', roles: ['admin', 'store', 'receptionist'] },
            { to: '/srf', icon: RiFileList3Line, label: 'Service Requests', roles: ['admin', 'store', 'ho', 'technician', 'captain'] },
            { to: '/estimate', icon: RiCheckboxCircleLine, label: 'Estimate & Approval', roles: ['admin', 'store', 'ho'] },
            { to: '/invoice', icon: RiFileTextLine, label: 'Invoicing', roles: ['admin', 'store', 'ho', 'accounts'] },
        ],
    },
    {
        label: 'SR Workflow',
        roles: ['admin', 'store', 'ho', 'technician', 'captain'],
        items: [
            { to: '/sr-transfer', icon: RiExchangeLine, label: 'SR Transfer', roles: ['admin', 'store', 'ho', 'captain'] },
            { to: '/sr-received', icon: RiStore2Line, label: 'SR Received', roles: ['admin', 'ho', 'captain'] },
            { to: '/technician-track', icon: RiMapPinLine, label: 'Technician Track', roles: ['admin', 'ho', 'captain'] },
            { to: '/technician', icon: RiSettings4Line, label: 'Technician Panel', roles: ['admin', 'technician'] },
            { to: '/ho-processing', icon: RiBuilding2Line, label: 'HO Processing', roles: ['admin', 'ho', 'captain'] },
        ],
    },
    {
        label: 'Customer',
        roles: ['admin', 'store', 'receptionist', 'ho', 'captain'],
        items: [
            { to: '/customers', icon: RiUser3Line, label: 'Customer Management', roles: ['admin', 'store', 'receptionist', 'ho'] },
        ],
    },
    {
        label: 'Inventory',
        roles: ['admin', 'store', 'ho', 'captain'],
        items: [
            { to: '/inventory/spares', icon: RiDatabase2Line, label: 'Spare Parts', roles: ['admin', 'store', 'ho'] },
            { to: '/inventory/inward', icon: RiTruckLine, label: 'Spare Inward', roles: ['admin', 'store', 'ho'] },
            { to: '/inventory/transfer', icon: RiArrowLeftRightLine, label: 'Spare Transfer', roles: ['admin', 'store', 'ho'] },
        ],
    },
    {
        label: 'Purchase',
        roles: ['admin', 'ho', 'accounts'],
        items: [
            { to: '/purchase', icon: RiShoppingCart2Line, label: 'Purchase Orders', roles: ['admin', 'ho', 'accounts'] },
            { to: '/warranty', icon: RiShieldCheckLine, label: 'Warranty', roles: ['admin', 'ho', 'store'] },
        ],
    },
    {
        label: 'Accounts',
        roles: ['admin', 'accounts'],
        items: [
            { to: '/accounts', icon: RiBankLine, label: 'Accounts', roles: ['admin', 'accounts'] },
        ],
    },
    {
        label: 'Config',
        roles: ['admin'],
        items: [
            { to: '/master', icon: RiShoppingBag3Line, label: 'Master Data', roles: ['admin'] },
            { to: '/reports', icon: RiBarChartBoxLine, label: 'Reports', roles: ['admin', 'accounts', 'captain'] },
        ],
    },
];

const ROLE_LABELS = {
    admin: 'HO Admin', store: 'Store Staff', technician: 'Technician',
    ho: 'HO Manager', accounts: 'Accounts', receptionist: 'Receptionist', captain: 'Captain',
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
                    <div className="user-avatar">{user.name?.charAt(0)}</div>
                    <div className="user-info">
                        <div className="user-name">{user.name}</div>
                        <div className="user-role">{ROLE_LABELS[user.role] || user.role}</div>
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
