import React, { createContext, useContext, useState, ReactNode } from 'react';
import { apiService } from '@/services/api'; // Make sure this is your API service

interface User {
  id: string;
  name: string;
  phone: string;
  district: string;
  farms: any[];
  taluk_name: string;
  taluk_tamil_name: string;
  boundary?: Array<{ latitude: number; longitude: number }>;
  location?: {
    latitude: number;
    longitude: number;
  };
  area?: number;
  ndvi?: number;
  ndwi?: number;
  bsi?: number;
}

interface AuthContextType {
  user: User | null;
  userId: string | null;
  login: (userId: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  updateLocation: (location: Partial<Pick<User, 'taluk_name' | 'taluk_tamil_name' | 'district' | 'boundary' | 'location' | 'area' | 'ndvi' | 'ndwi' | 'bsi'>>) => void;
}

const DUMMY_USER: User = {
  id: '1',
  name: 'Raman Kumar',
  phone: '+91 9876543210',
  district: '',
  farms: [],
  taluk_name: 'Sholinganallur',
  taluk_tamil_name: 'சோழிங்கநல்லூர்',
  boundary: [],
  location: {
    latitude: 10.8248,
    longitude: 78.7411,
  },
  area: 0,
  ndvi: undefined,
  ndwi: undefined,
  bsi: undefined,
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
      // Find latest NDVI result if available
      let ndvi, ndwi, bsi;
      let location: User['location'] = undefined;
      if (userData?.ndviResults) {
        // Get all entries as [id, data] pairs, sort by createdAt descending
        const resultsArr = Object.values(userData.ndviResults)
          .filter((r: any) => r && r.result && r.createdAt)
          .sort((a: any, b: any) => new Date((b as any).createdAt).getTime() - new Date((a as any).createdAt).getTime());
        if (resultsArr.length > 0) {
          const latestResult = resultsArr[0] as any;
          ndvi = latestResult.result?.ndvi;
          ndwi = latestResult.result?.ndwi;
          bsi = latestResult.result?.bsi;
          // Set location from first boundary point if available
          if (Array.isArray(latestResult.boundary) && latestResult.boundary.length > 0) {
            location = {
              latitude: latestResult.boundary[0].latitude,
              longitude: latestResult.boundary[0].longitude,
            };
          }
        }
      }
      // Always use fallback for missing fields
      setUser({
        id: uid,
        name: userData?.username || DUMMY_USER.name,
        phone: userData?.phone || DUMMY_USER.phone,
        district: userData?.village || DUMMY_USER.district,
        farms: userData?.farms || DUMMY_USER.farms,
        taluk_name: userData?.taluk_name || DUMMY_USER.taluk_name,
        taluk_tamil_name: userData?.taluk_tamil_name || DUMMY_USER.taluk_tamil_name,
        boundary: userData?.boundary || DUMMY_USER.boundary,
        location: location || userData?.location || DUMMY_USER.location,
        area: userData?.area || DUMMY_USER.area,
        ndvi,
        ndwi,
        bsi,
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

  // Update user's location fields, boundary, centroid, area, and indices
  const updateLocation = (location: Partial<Pick<User, 'taluk_name' | 'taluk_tamil_name' | 'district' | 'boundary' | 'location' | 'area' | 'ndvi' | 'ndwi' | 'bsi'>>) => {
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