import { useCallback, useState, type ReactNode } from 'react';
import { authApi } from '../api/authApi';
import { DEMO_CREDENTIALS } from '../constants/roles';
import { demoStore } from '../services/demoStore';
import type { LoginCredentials, RoleName, User } from '../types';
import { AuthContext } from './authContextDef';

function loadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('smarterp_user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => loadStoredUser());

  const login = useCallback(async (credentials: LoginCredentials) => {
    const res = await authApi.login(credentials);
    localStorage.setItem('access_token', res.access_token);
    if (res.refresh_token) localStorage.setItem('refresh_token', res.refresh_token);
    localStorage.setItem('smarterp_user', JSON.stringify(res.user));
    setUser(res.user);
  }, []);

  const switchDemoRole = useCallback(async (role: RoleName) => {
    const cred = DEMO_CREDENTIALS.find((c) => c.role === role);
    if (!cred) return;
    const nextUser = demoStore.authenticate(cred.email, cred.password);
    localStorage.setItem('access_token', `demo-jwt-${role.toLowerCase()}-${Date.now()}`);
    localStorage.setItem('smarterp_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('smarterp_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        switchDemoRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
