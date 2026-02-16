import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Tenant, UserRole } from '../types';
import { db } from '../services/mockDb';

interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (storeName: string, ownerName: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  isLoading: boolean;
  daysLeftInTrial: number;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Permission Map
const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  [UserRole.ADMIN]: ['*'], // Full access
  [UserRole.MANAGER]: ['VIEW_DASHBOARD', 'VIEW_REPORTS', 'MANAGE_INVENTORY', 'MANAGE_EMPLOYEES', 'POS', 'DELETE_PRODUCT', 'EDIT_PRODUCT'],
  [UserRole.CASHIER]: ['POS', 'VIEW_DASHBOARD_BASIC'],
  [UserRole.HR]: ['MANAGE_EMPLOYEES', 'VIEW_DASHBOARD_BASIC'],
  [UserRole.ACCOUNTANT]: ['VIEW_REPORTS', 'MANAGE_FINANCE', 'VIEW_DASHBOARD']
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching tenant config
    const loadedTenant = db.getTenant();
    setTenant(loadedTenant);
    
    // Check session
    const sessionUser = localStorage.getItem('titan_session_user');
    if (sessionUser) {
      setUser(JSON.parse(sessionUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    // Lookup in mock DB
    const users = db.getUsers();
    const foundUser = users.find(u => u.username === username);

    if (foundUser) {
       // Check password if available (backward compatibility with seed data)
       const isPasswordValid = foundUser.password ? foundUser.password === password : password === 'password';
       
       if(isPasswordValid) {
          setUser(foundUser);
          localStorage.setItem('titan_session_user', JSON.stringify(foundUser));
          
          // Refresh Tenant data on login
          const loadedTenant = db.getTenant();
          setTenant(loadedTenant);
          
          return true;
       }
    }
    return false;
  };

  const register = async (storeName: string, ownerName: string, email: string, password: string): Promise<boolean> => {
    try {
      const newUser = db.registerTenant(storeName, ownerName, email, password);
      setUser(newUser);
      localStorage.setItem('titan_session_user', JSON.stringify(newUser));
      
      const loadedTenant = db.getTenant();
      setTenant(loadedTenant);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('titan_session_user');
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    if (permissions.includes('*')) return true;
    return permissions.includes(permission);
  };

  const daysLeftInTrial = tenant 
    ? Math.max(0, Math.ceil((tenant.trialEndsAt - Date.now()) / (1000 * 60 * 60 * 24))) 
    : 0;

  return (
    <AuthContext.Provider value={{ user, tenant, isAuthenticated: !!user, login, register, logout, hasPermission, isLoading, daysLeftInTrial }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);