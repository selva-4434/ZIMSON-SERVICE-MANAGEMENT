import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'zimson_user';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    });

    const login = useCallback((userData, remember = false) => {
        const payload = { ...userData, token: 'mock-jwt-token-' + userData.role };
        if (remember) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } else {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        }
        setUser(payload);
        return payload;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
        setUser(null);
    }, []);

    const hasRole = useCallback((roles) => {
        if (!user) return false;
        if (typeof roles === 'string') return user.role === roles;
        return roles.includes(user.role);
    }, [user]);

    return (
        <AuthContext.Provider value={{ user, login, logout, hasRole, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
