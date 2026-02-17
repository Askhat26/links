import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { authApi, setToken, clearToken, isAuthenticated, type AuthResponse } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      authApi.me()
        .then((res) => setUser(res.user))
        .catch(() => { clearToken(); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res: AuthResponse = await authApi.login(email, password);
    setToken(res.token);
    setUser(res.user);
    navigate("/dashboard");
  }, [navigate]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res: AuthResponse = await authApi.register(name, email, password);
    setToken(res.token);
    setUser(res.user);
    navigate("/dashboard");
  }, [navigate]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    navigate("/login");
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
