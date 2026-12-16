import { createContext } from "react";

export const AUTH_SESSION_KEY = "haaju-shop-auth";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "customer";
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  restoreError: string;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<AuthUser | null>;
  logout: () => void;
}

export const authContext = createContext<AuthContextValue | null>(null);
