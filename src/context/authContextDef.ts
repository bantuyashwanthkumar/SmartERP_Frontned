import { createContext } from 'react';
import type { LoginCredentials, RoleName, User } from '../types';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  switchDemoRole: (role: RoleName) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
