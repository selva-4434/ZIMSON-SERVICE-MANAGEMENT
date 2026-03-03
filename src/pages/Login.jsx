import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { RiEyeLine, RiEyeOffLine, RiLockLine, RiMailLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import './Login.css';

const DEMO_ACCOUNTS = [
    { role: 'admin', email: 'admin@zimson.com', password: 'admin123', name: 'Admin Kumar', color: '#1A3C6E' },
    { role: 'agent', email: 'agent@zimson.com', password: 'agent123', name: 'Agent User', color: '#b45309' },
    { role: 'store', email: 'store@zimson.com', password: 'store123', name: 'Store User', color: '#0369a1' },
    { role: 'technician', email: 'tech@zimson.com', password: 'tech123', name: 'Ravi Kumar', color: '#7c3aed' },
    { role: 'ho', email: 'ho@zimson.com', password: 'ho123', name: 'Manager', color: '#0891b2' },
    { role: 'accounts', email: 'accounts@zimson.com', password: 'acc123', name: 'Accounts User', color: '#16a34a' },
    { role: 'receptionist', email: 'reception@zimson.com', password: 'rec123', name: 'Receptionist', color: '#d97706' },
    { role: 'hoUser', email: 'houser@zimson.com', password: 'houser123', name: 'HO User', color: '#9333ea' },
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

const ROLE_DESCRIPTIONS = {
    admin: 'Full system access',
    agent: 'Super user — full access',
    store: 'Store-level operations',
    technician: 'Repair & workshop',
    ho: 'Head office operations',
    accounts: 'Financial management',
    receptionist: 'Customer intake',
    hoUser: 'HO workflow panel',
};

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPwd, setShowPwd] = useState(false);
    const [remember, setRemember] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

    const validate = () => {
        const e = {};
        if (!form.email) e.email = 'Email is required';
        if (!form.password) e.password = 'Password is required';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        await new Promise(r => setTimeout(r, 700));
        const account = DEMO_ACCOUNTS.find(a => a.email === form.email && a.password === form.password);
        if (!account) {
            setErrors({ password: 'Invalid credentials. Try a demo account below.' });
            setLoading(false);
            return;
        }
        login({ role: account.role, name: account.name, email: account.email }, remember);
        toast.success(`Welcome, ${account.name}!`);
        navigate('/dashboard');
        setLoading(false);
    };

    const fillDemo = (account) => {
        setForm({ email: account.email, password: account.password });
        setErrors({});
    };

    return (
        <div className="login-page">
            {/* Left Panel */}
            <div className="login-left">
                <div className="login-brand">
                    <div className="login-logo-mark">Z</div>
                    <div>
                        <div className="login-brand-name">ZIMSON</div>
                        <div className="login-brand-sub">Watch Service Management</div>
                    </div>
                </div>

                <div className="login-hero-content">
                    <h1>Service Excellence,<br />Precisely Tracked.</h1>
                    <p>Manage every watch repair from intake to delivery — with full visibility at every step.</p>
                    <div className="login-features">
                        <div className="login-feature"><span className="feature-dot" /> Multi-branch service tracking</div>
                        <div className="login-feature"><span className="feature-dot" /> Real-time technician assignment</div>
                        <div className="login-feature"><span className="feature-dot" /> Customer OTP & link approvals</div>
                        <div className="login-feature"><span className="feature-dot" /> Digital invoicing & GST reports</div>
                        <div className="login-feature"><span className="feature-dot" /> Inventory & vendor management</div>
                    </div>
                </div>

                <div className="login-left-footer">© {new Date().getFullYear()} Zimson Watches Private Limited</div>
            </div>

            {/* Right Panel */}
            <div className="login-right">
                <div className="login-card">
                    <div className="login-card-header">
                        <h2>Sign in to your account</h2>
                        <p>Enter your credentials or use a demo account to explore.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email Address <span className="required">*</span></label>
                            <div className="input-icon-wrap">
                                <RiMailLine className="input-icon" />
                                <input type="email" className={`form-input with-icon ${errors.email ? 'error' : ''}`}
                                    placeholder="you@zimson.com" value={form.email} onChange={e => set('email', e.target.value)} />
                            </div>
                            {errors.email && <div className="form-error">{errors.email}</div>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password <span className="required">*</span></label>
                            <div className="input-icon-wrap">
                                <RiLockLine className="input-icon" />
                                <input type={showPwd ? 'text' : 'password'} className={`form-input with-icon with-icon-right ${errors.password ? 'error' : ''}`}
                                    placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} />
                                <button type="button" className="pwd-toggle" onClick={() => setShowPwd(v => !v)}>
                                    {showPwd ? <RiEyeOffLine /> : <RiEyeLine />}
                                </button>
                            </div>
                            {errors.password && <div className="form-error">{errors.password}</div>}
                        </div>

                        <div className="login-checks">
                            <label className="checkbox-label">
                                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
                                <span>Remember me</span>
                            </label>
                            <button type="button" className="btn-link forgot-link">Forgot password?</button>
                        </div>

                        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                            {loading ? <><span className="spinner" /> Signing in…</> : 'Sign In'}
                        </button>
                    </form>

                    {/* Demo Accounts */}
                    <div className="demo-section">
                        <div className="demo-label"><span>QUICK DEMO ACCESS</span></div>
                        <div className="demo-grid">
                            {DEMO_ACCOUNTS.map(a => (
                                <button key={a.role} className="demo-btn" onClick={() => fillDemo(a)} style={{ '--demo-color': a.color }} type="button">
                                    <span className="demo-dot" />
                                    <span className="demo-btn-content">
                                        <span className="demo-btn-role">{ROLE_LABELS[a.role]}</span>
                                        <span className="demo-btn-desc">{ROLE_DESCRIPTIONS[a.role]}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
