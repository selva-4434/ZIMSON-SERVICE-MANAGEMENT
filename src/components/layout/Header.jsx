import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
    RiSearchLine, RiNotification3Line, RiSunLine, RiMoonLine,
    RiUser3Line, RiSettings3Line, RiLogoutBoxLine, RiArrowDownSLine
} from 'react-icons/ri';
import './Header.css';

const ROLE_LABELS = { admin: 'HO Admin', store: 'Store Staff', technician: 'Technician', ho: 'HO Manager' };

export default function Header({ onThemeToggle, isDark, sidebarCollapsed }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const dropRef = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setShowDropdown(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = () => { logout(); navigate('/login'); };
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchValue.trim()) navigate(`/srf?search=${encodeURIComponent(searchValue.trim())}`);
    };

    return (
        <header className={`app-header ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <form className="header-search" onSubmit={handleSearch}>
                <RiSearchLine className="search-icon-h" />
                <input
                    type="text"
                    placeholder="Search SR number, customer…"
                    value={searchValue}
                    onChange={e => setSearchValue(e.target.value)}
                    className="header-search-input"
                />
            </form>

            <div className="header-right">
                <button className="icon-btn" onClick={onThemeToggle} title="Toggle theme">
                    {isDark ? <RiSunLine /> : <RiMoonLine />}
                </button>

                <button className="icon-btn notif-btn" title="Notifications">
                    <RiNotification3Line />
                    <span className="notif-dot" />
                </button>

                <div className="user-dropdown-wrap" ref={dropRef}>
                    <button className="user-menu-btn" onClick={() => setShowDropdown(v => !v)}>
                        <div className="header-avatar">{user?.name?.charAt(0)}</div>
                        <div className="user-menu-info">
                            <span className="user-menu-name">{user?.name}</span>
                            <span className="user-menu-role">{ROLE_LABELS[user?.role] || user?.role}</span>
                        </div>
                        <RiArrowDownSLine className={`chevron ${showDropdown ? 'open' : ''}`} />
                    </button>

                    {showDropdown && (
                        <div className="user-dropdown">
                            <div className="dropdown-header">
                                <div className="header-avatar lg">{user?.name?.charAt(0)}</div>
                                <div>
                                    <div className="user-menu-name">{user?.name}</div>
                                    <div className="dropdown-email">{user?.email}</div>
                                </div>
                            </div>
                            <div className="dropdown-divider" />
                            <button className="dropdown-item" onClick={() => setShowDropdown(false)}>
                                <RiUser3Line /> Profile
                            </button>
                            <button className="dropdown-item" onClick={() => setShowDropdown(false)}>
                                <RiSettings3Line /> Settings
                            </button>
                            <div className="dropdown-divider" />
                            <button className="dropdown-item danger" onClick={handleLogout}>
                                <RiLogoutBoxLine /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
