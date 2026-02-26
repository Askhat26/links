// src/components/AdminLayout.tsx
import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { AdminSidebar } from "@/components/AdminSidebar";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex w-full bg-background">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center justify-between gap-4 border-b border-border px-4 bg-card">
          <h1 className="text-sm font-medium text-foreground">
            Admin Console
          </h1>
          {user && (
            <div className="text-xs text-muted-foreground">
              Signed in as{" "}
              <span className="font-medium text-foreground">
                {user.email}
              </span>
            </div>
          )}
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}