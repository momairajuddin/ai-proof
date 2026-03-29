import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_USER_KEY = "@ai_proof_auth_user";
const AUTH_USERS_DB_KEY = "@ai_proof_users_db";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => ({ success: false }),
  signup: async () => ({ success: false }),
  logout: async () => {},
});

interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_USER_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const getUsersDb = useCallback(async (): Promise<StoredUser[]> => {
    try {
      const data = await AsyncStorage.getItem(AUTH_USERS_DB_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const users = await getUsersDb();
      const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        return { success: false, error: "An account with this email already exists" };
      }
      const newUser: StoredUser = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
        name,
        email: email.toLowerCase(),
        password,
      };
      users.push(newUser);
      await AsyncStorage.setItem(AUTH_USERS_DB_KEY, JSON.stringify(users));
      const authUser: AuthUser = { id: newUser.id, name: newUser.name, email: newUser.email };
      await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { success: true };
    } catch {
      return { success: false, error: "Something went wrong. Please try again." };
    }
  }, [getUsersDb]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const users = await getUsersDb();
      const found = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!found) {
        return { success: false, error: "Invalid email or password" };
      }
      const authUser: AuthUser = { id: found.id, name: found.name, email: found.email };
      await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { success: true };
    } catch {
      return { success: false, error: "Something went wrong. Please try again." };
    }
  }, [getUsersDb]);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
