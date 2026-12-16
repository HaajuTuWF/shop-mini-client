import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { AUTH_SESSION_KEY, authContext } from "./auth-context";
import type { AuthUser } from "./auth-context";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

interface AuthSession {
  user: AuthUser;
  access_token: string;
  refresh_token: string;
}

interface AuthResponse {
  user?: AuthUser;
  access_token?: string;
  refresh_token?: string;
  confirmation_required?: boolean;
}

class AuthRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? String(body.message)
        : `Yêu cầu thất bại (HTTP ${response.status})`;
    throw new AuthRequestError(message, response.status);
  }
  if (!body || typeof body !== "object") {
    throw new Error("Phản hồi xác thực không hợp lệ");
  }
  return body as T;
}

async function postAuth(
  path: string,
  payload: Record<string, string>
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return readResponse<AuthResponse>(response);
}

function requireSession(response: AuthResponse): AuthSession {
  if (!response.user || !response.access_token || !response.refresh_token) {
    throw new Error("Phản hồi đăng nhập thiếu thông tin phiên");
  }
  return {
    user: response.user,
    access_token: response.access_token,
    refresh_token: response.refresh_token,
  };
}

function saveSession(session: AuthSession) {
  sessionStorage.setItem(
    AUTH_SESSION_KEY,
    JSON.stringify({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    })
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [restoreError, setRestoreError] = useState("");

  const acceptSession = useCallback((session: AuthSession) => {
    saveSession(session);
    setUser(session.user);
    setRestoreError("");
    return session.user;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const session = requireSession(await postAuth("login", { email, password }));
      return acceptSession(session);
    },
    [acceptSession]
  );

  const register = useCallback(
    async (email: string, password: string, fullName: string) => {
      const response = await postAuth("register", {
        email,
        password,
        full_name: fullName,
      });
      if (response.confirmation_required) return null;
      return acceptSession(requireSession(response));
    },
    [acceptSession]
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setUser(null);
    setRestoreError("");
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const saved = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (!saved) {
        setLoading(false);
        return;
      }

      try {
        const tokens = JSON.parse(saved) as {
          access_token?: string;
          refresh_token?: string;
        };
        if (!tokens.access_token || !tokens.refresh_token) {
          throw new Error("Phiên đăng nhập đã lưu không hợp lệ");
        }

        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        if (response.ok) {
          const result = await readResponse<{ user: AuthUser }>(response);
          if (active) setUser(result.user);
          return;
        }

        if (response.status !== 401) {
          await readResponse(response);
          return;
        }

        const refreshed = await postAuth("refresh", {
          refresh_token: tokens.refresh_token,
        });
        if (active) acceptSession(requireSession(refreshed));
      } catch (error) {
        if (active) {
          if (
            error instanceof AuthRequestError &&
            (error.status === 400 || error.status === 401)
          ) {
            sessionStorage.removeItem(AUTH_SESSION_KEY);
            setRestoreError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          } else if (error instanceof Error) {
            setRestoreError(error.message);
          } else {
            setRestoreError("Không thể khôi phục phiên đăng nhập");
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [acceptSession]);

  const value = useMemo(
    () => ({ user, loading, restoreError, login, register, logout }),
    [user, loading, restoreError, login, register, logout]
  );

  return <authContext.Provider value={value}>{children}</authContext.Provider>;
}
