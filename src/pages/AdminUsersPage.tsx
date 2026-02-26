import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi, type AdminUserSummary } from "@/lib/api";
import { AdminLayout } from "@/components/AdminLayout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { Search, Shield } from "lucide-react";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", query],
    queryFn: () => adminApi.getUsers({ q: query, page: 1, limit: 50 }),
  });

  const users = data?.users || [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(search.trim());
  };

  const handleRowClick = (u: AdminUserSummary) => {
    navigate(`/admin/users/${u.id}`);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">
            Users
          </h2>
          <p className="text-muted-foreground mt-1">
            Browse and manage all creators on the platform.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Search Users
            </CardTitle>
            <CardDescription>
              Search by name, email, or username.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 max-w-md"
            >
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button type="submit" variant="outline">
                Search
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">
              All Users
            </CardTitle>
            <CardDescription>
              {data
                ? `${data.total} users found`
                : "Loading users..."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full rounded" />
                <Skeleton className="h-10 w-full rounded" />
                <Skeleton className="h-10 w-full rounded" />
              </div>
            ) : users.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No users match your search.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-xs uppercase">
                      <th className="text-left py-2 px-2">Name</th>
                      <th className="text-left py-2 px-2">Email</th>
                      <th className="text-left py-2 px-2">Username</th>
                      <th className="text-left py-2 px-2">Role</th>
                      <th className="text-left py-2 px-2">Status</th>
                      <th className="text-left py-2 px-2">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-border hover:bg-muted cursor-pointer"
                        onClick={() => handleRowClick(u)}
                      >
                        <td className="py-2 px-2">
                          {u.full_name || "(no name)"}
                        </td>
                        <td className="py-2 px-2">{u.email}</td>
                        <td className="py-2 px-2">
                          {u.username || "-"}
                        </td>
                        <td className="py-2 px-2 flex items-center gap-1">
                          {u.role}
                          {u.role === "admin" && (
                            <Shield className="h-3 w-3 text-primary" />
                          )}
                        </td>
                        <td className="py-2 px-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${
                              u.status === "suspended"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {u.status || "active"}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-xs text-muted-foreground">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}