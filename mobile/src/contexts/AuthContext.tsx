import React, { createContext, useContext } from 'react';
import { AuthUser } from '../services/authService';
import { Business } from '@small-business-manager/shared';

interface AuthContextType {
  user: AuthUser | null;
  business: Business | null;
  signIn: (email: string, password: string) => Promise<{ user: AuthUser; error?: string }>;
  signUp: (email: string, password: string, name: string, phone: string) => Promise<{ user: AuthUser; error?: string }>;
  signOut: () => Promise<void>;
  setupBusiness: (businessData: any) => Promise<{ business: Business; error?: string }>;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

