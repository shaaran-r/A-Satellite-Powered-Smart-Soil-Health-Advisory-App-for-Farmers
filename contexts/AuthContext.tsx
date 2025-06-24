import React, { createContext, useContext, useState, ReactNode } from 'react';
import { apiService } from '@/services/api'; // Make sure this is your API service

interface User {
  id: string;
  name: string;
  phone: string;
  village: string;
  farms: any[];
  taluk_name: string;
  taluk_tamil_name: string;
}

interface AuthContextType {
  user: User | null;
  userId: string | null;
  login: (userId: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  updateLocation: (location: Partial<Pick<User, 'taluk_name' | 'taluk_tamil_name' | 'village'>>) => void;
}

const DUMMY_USER: User = {
  id: '1',
  name: 'Raman Kumar',
  phone: '+91 9876543210',
  village: 'Tiruvallur',
  farms: [],
  taluk_name: 'Sholinganallur',
  taluk_tamil_name: 'சோழிங்கநல்லூர்',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(DUMMY_USER);
  const [userId, setUserId] = useState<string | null>(DUMMY_USER.id);

  // Fetch user data from Firebase using userId
  const login = async (uid: string) => {
    try {
      // Replace with your actual API call to fetch user by userId
      const userData = await apiService.getUser(uid);
      // Always use fallback for missing fields
      setUser({
        id: uid,
        name: userData?.username || DUMMY_USER.name,
        phone: userData?.phone || DUMMY_USER.phone,
        village: userData?.village || DUMMY_USER.village,
        farms: userData?.farms || DUMMY_USER.farms,
        taluk_name: userData?.taluk_name || DUMMY_USER.taluk_name,
        taluk_tamil_name: userData?.taluk_tamil_name || DUMMY_USER.taluk_tamil_name,
      });
      setUserId(uid);
    } catch (error) {
      // If fetch fails, fallback to dummy user
      setUser(DUMMY_USER);
      setUserId(DUMMY_USER.id);
    }
  };

  const logout = () => {
    setUser(null);
    setUserId(null);
  };

  const isAuthenticated = user !== null;

  // Update user's location fields
  const updateLocation = (location: Partial<Pick<User, 'taluk_name' | 'taluk_tamil_name' | 'village'>>) => {
    setUser(prev => prev ? {
      ...prev,
      ...location,
    } : prev);
  };

  return (
    <AuthContext.Provider value={{ user, userId, login, logout, isAuthenticated, updateLocation }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}