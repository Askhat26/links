// src/hooks/use-auth.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  authApi,
  setToken,
  clearToken,
  isAuthenticated,
  type AuthResponse,
} from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: "user" | "admin";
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

  // Initialize auth state on mount
  useEffect(() => {
    async function init() {
      if (!isAuthenticated()) {
        setLoading(false);
        return;
      }

      try {
        // Try localStorage first
        const stored = localStorage.getItem("user");
        if (stored) {
          setUser(JSON.parse(stored));
          setLoading(false);
          return;
        }

        // Fallback: call backend
        const res = await authApi.me();
        setUser(res.user);
        localStorage.setItem("user", JSON.stringify(res.user));
      } catch {
        clearToken();
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res: AuthResponse = await authApi.login(email, password);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem("user", JSON.stringify(res.user));

      // Redirect based on role
      if (res.user.role === "admin") {
        navigate("/admin"); // admin landing page
      } else {
        navigate("/choose-plan"); // non-admins go to Choose Plan
      }
    },
    [navigate]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res: AuthResponse = await authApi.register(name, email, password);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem("user", JSON.stringify(res.user));
      // After sign up, also send to Choose Plan
      navigate("/choose-plan");
    },
    [navigate]
  );

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem("user");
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