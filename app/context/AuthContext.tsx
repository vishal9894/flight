"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../lib/axios";
import {
  logout as authLogout,
  getStoredToken,
  getStoredUser,
} from "../services/auth.service";

interface User {
  name: string;
  email: string;
  picture?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  sessionUser: boolean;
  login: (userData: User) => void;
  logout: () => void;
  requireLogin: () => void;
  openLogin: boolean;
  setOpenLogin: (open: boolean) => void;
  fetchUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [sessionUser, setSessionUser] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);

  const fetchUserProfile = async () => {
    if (!getStoredToken()) {
      setUser(null);
      setSessionUser(false);
      return;
    }

    const storedUser = getStoredUser();
    if (storedUser) {
      setUser({
        name: storedUser.name || storedUser.firstname || "User",
        email: storedUser.email,
        picture: storedUser.picture,
      });
      setSessionUser(true);
    }

    try {
      const response = await api.get('pg/api/auth/v2/me');
      console.log(response.data)
      if (response.data) {
        setUser(response?.data?.account
         
        );
        setSessionUser(true);
      }
    } catch {
      // User not logged in or token expired
      setUser(null);
      setSessionUser(false);
    }
  };

  // Initialize auth from localStorage and fetch profile if token exists
  useEffect(() => {
    void fetchUserProfile();
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    setSessionUser(true);
  };

  const logout = () => {
    authLogout();
    setUser(null);
    setSessionUser(false);
    // Force full page reload to clear all state
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  const requireLogin = () => {
    console.log("Login required");
  };

  return (
    <AuthContext.Provider value={{ user, sessionUser, login, logout, requireLogin, openLogin, setOpenLogin, fetchUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};