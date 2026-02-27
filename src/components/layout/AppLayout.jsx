import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from './Sidebar';
import Header from './Header';
import './AppLayout.css';

export default function AppLayout() {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');

    useEffect(() => {
        if (!isAuthenticated) navigate('/login', { replace: true });
    }, [isAuthenticated, navigate]);

    const handleThemeToggle = () => {
        const next = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        setIsDark(!isDark);
    };

    if (!isAuthenticated) return null;

    return (
        <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
            <div className="app-main">
                <Header onThemeToggle={handleThemeToggle} isDark={isDark} sidebarCollapsed={collapsed} />
                <main className="app-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
