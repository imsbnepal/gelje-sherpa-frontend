// store/authStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/auth";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  justRegistered?: boolean;
  userType: string | null;
  setUser: (user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    verified: boolean | null;
  }) => void;
  setUserType: (userType: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setJustRegistered: (justRegistered: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      userType: null,
      setUser: (user) => set({ user: { ...user, phone: user.phone || "" } }),
      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken, isAuthenticated: true }),
      setJustRegistered: (justRegistered: boolean) => set({ justRegistered }),
      setUserType: (userType: string) => set({ userType }),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          userType: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "auth-storage",
      storage: {
        getItem: (name) => {
          const item = sessionStorage.getItem(name);
          return item ? JSON.parse(item) : null;
        },
        setItem: (name, value) => {
          sessionStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => {
          sessionStorage.removeItem(name);
        },
      },
    }
  )
);
