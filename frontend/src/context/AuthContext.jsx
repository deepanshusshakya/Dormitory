import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        // Immediately initialize user from localStorage — no async, no delay
        try {
            const saved = localStorage.getItem('user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    // loading is only true if there's a token but NO user yet in localStorage (rare edge case)
    const [loading, setLoading] = useState(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        return !!(token && !savedUser); // false in almost all normal cases
    });

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }

        // Background token verification — non-fatal
        api.get('/auth/me')
            .then(res => {
                if (res.data.success) {
                    setUser(res.data.user);
                    localStorage.setItem('user', JSON.stringify(res.data.user));
                }
            })
            .catch(err => {
                // Only logout on explicit 401 Unauthorized — not on network errors
                if (err.response && err.response.status === 401) {
                    console.warn('Token invalid, logging out.');
                    logout();
                } else {
                    console.warn('Could not verify session (network issue), keeping local session.');
                }
            })
            .finally(() => setLoading(false));
    }, [logout]);

    const login = async (email, password) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            if (res.data.success) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                setUser(res.data.user);
                return { success: true };
            }
            return { success: false, message: 'Login failed. Please check credentials.' };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Login failed. Please check credentials.'
            };
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

