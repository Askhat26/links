// src/components/AdminSidebar.tsx
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, TicketPercent, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function AdminSidebar() {
  const { logout, user } = useAuth();

  const navItems = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  ];

  return (
    <aside className="w-60 border-r border-border bg-card flex flex-col">
      {/* Header */}
      <div className="h-14 flex items-center px-4 border-b border-border">
        <div className="flex flex-col">
          <span className="font-display font-bold text-sm">Super Admin</span>
          {user && (
            <span className="text-[11px] text-muted-foreground truncate">
              {user.email}
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer: Logout */}
      <div className="border-t border-border p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full flex items-center justify-start gap-2 text-sm text-muted-foreground hover:text-foreground"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </div>
    </aside>
  );
}