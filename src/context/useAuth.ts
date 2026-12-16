import { useContext } from "react";
import { authContext } from "./auth-context";

export function useAuth() {
  const context = useContext(authContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return context;
}
