import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('auth_user');
    return saved ? JSON.parse(saved) : null;
  });

  async function login(email, password) {
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      sessionStorage.setItem('jwt_token', data.token);
      sessionStorage.setItem('auth_user', JSON.stringify(data));
      setUser(data);
      return { ok: true };
    } catch {
      // Offline demo fallback when API Gateway is not started locally
      const demoUsers = {
        'admin@campus.edu': { fullName: 'Campus Admin', email, role: 'ADMIN', pass: 'admin123' },
        'faculty@campus.edu': { fullName: 'Dr. Rao', email, role: 'FACULTY', pass: 'faculty123' },
        'student@campus.edu': { fullName: 'Ananya Reddy', email, role: 'STUDENT', pass: 'student123' }
      };
      const hit = demoUsers[email.toLowerCase()];
      if (hit && hit.pass === password) {
        const u = { fullName: hit.fullName, email: hit.email, role: hit.role, token: 'demo-jwt-token' };
        sessionStorage.setItem('jwt_token', u.token);
        sessionStorage.setItem('auth_user', JSON.stringify(u));
        setUser(u);
        return { ok: true, demo: true };
      }
      return { ok: false, message: 'Invalid credentials (try admin@campus.edu / admin123)' };
    }
  }

  function logout() {
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('auth_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
