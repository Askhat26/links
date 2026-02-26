// src/components/RequireAdmin.tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";

export function RequireAdmin({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        Checking admin access…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}