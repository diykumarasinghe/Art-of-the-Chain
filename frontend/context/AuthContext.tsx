'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loginAsCustomer: (name: string, email: string) => Promise<any>;
  loginAsAdmin: (email?: string, password?: string) => Promise<any>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('aotc_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }
  }, []);

  const loginAsCustomer = async (name: string, email: string) => {
    try {
      // 1. Try to login (password defaults to 'password123' for customer quick login)
      const result = await api.login({ email, password: 'password123' });
      setUser(result.user);
      return result.user;
    } catch (e) {
      // 2. If login fails, auto-register
      try {
        const result = await api.register({
          name,
          email,
          password: 'password123',
          phone: '0767270603',
          whatsappNumber: 'whatsapp:+94767270603',
          role: 'USER',
        });
        setUser(result.user);
        return result.user;
      } catch (regErr: any) {
        console.error('Customer login/register failed:', regErr);
        throw regErr;
      }
    }
  };

  const loginAsAdmin = async (email = 'admin@artofthechain.com', password = 'password123') => {
    try {
      const result = await api.login({ email, password });
      setUser(result.user);
      return result.user;
    } catch (err: any) {
      console.error('Admin login failed:', err);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('aotc_user');
    localStorage.removeItem('aotc_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        loginAsCustomer,
        loginAsAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
