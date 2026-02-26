// src/pages/AdminUserDetailPage.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, type AdminUserDetail } from "@/lib/api";
import { AdminLayout } from "@/components/AdminLayout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Shield, UserX } from "lucide-react";

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  // Fetch user detail
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-user", id],
    queryFn: () => adminApi.getUser(id!),
    enabled: !!id,
  });

  // Mutations
  const updateStatus = useMutation({
    mutationFn: (status: "active" | "suspended") =>
      adminApi.updateUserStatus(id!, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-user", id] });
    },
  });

  const updatePlan = useMutation({
    mutationFn: (data: {
      plan: string;
      plan_status?: "active" | "past_due" | "canceled" | "trialing";
      plan_renewal_date?: string | null;
    }) => adminApi.updateUserPlan(id!, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-user", id] });
    },
  });

  // ── Plan editing local state (hooks must be before any return) ──
  const [planName, setPlanName] = useState<string>("Free");
  const [planStatus, setPlanStatus] = useState<
    "active" | "past_due" | "canceled" | "trialing"
  >("active");
  const [planRenewal, setPlanRenewal] = useState<string>("");

  // Sync local state when data changes
  useEffect(() => {
    if (!data) return;
    setPlanName(data.plan || "Free");
    setPlanStatus((data.plan_status as any) || "active");
    setPlanRenewal(
      data.plan_renewal_date
        ? new Date(data.plan_renewal_date).toISOString().slice(0, 16)
        : ""
    );
  }, [data]);

  // Handlers
  const handleToggleStatus = async () => {
    if (!data) return;
    const newStatus = data.status === "suspended" ? "active" : "suspended";
    try {
      await updateStatus.mutateAsync(newStatus);
      toast.success(
        `User status updated to ${
          newStatus === "active" ? "Active" : "Suspended"
        }`
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handlePlanSave = async () => {
    if (!planName.trim()) {
      toast.error("Plan name is required");
      return;
    }

    const body: {
      plan: string;
      plan_status?: "active" | "past_due" | "canceled" | "trialing";
      plan_renewal_date?: string | null;
    } = {
      plan: planName.trim(),
      plan_status: planStatus,
      plan_renewal_date: planRenewal
        ? new Date(planRenewal).toISOString()
        : null,
    };

    try {
      await updatePlan.mutateAsync(body);
      toast.success("Plan updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to update plan");
    }
  };

  // ── Conditional rendering AFTER all hooks ──

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6 max-w-4xl">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-[260px] w-full rounded-lg" />
          <Skeleton className="h-[200px] w-full rounded-lg" />
        </div>
      </AdminLayout>
    );
  }

  if (isError || !data) {
    return (
      <AdminLayout>
        <div className="space-y-4 max-w-2xl">
          <p className="text-muted-foreground">
            Failed to load user details.
          </p>
          <Button variant="outline" onClick={() => navigate("/admin/users")}>
            Back to Users
          </Button>
        </div>
      </AdminLayout>
    );
  }

  const user: AdminUserDetail = data;
  const joined = new Date(user.created_at).toLocaleString();

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-display text-foreground">
              {user.full_name || "Unknown User"}
            </h2>
            <p className="text-sm text-muted-foreground flex flex-wrap gap-1">
              @{user.username || "no-username"} · {user.email}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Joined {joined}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={user.status === "suspended" ? "destructive" : "default"}
            >
              {user.status?.toUpperCase() || "ACTIVE"}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              {user.role?.toUpperCase() || "USER"}
              {user.role === "admin" && (
                <Shield className="h-3 w-3 text-primary" />
              )}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: account info + profile & activity */}
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display">
                  Account Info
                </CardTitle>
                <CardDescription>
                  Basic account details and status.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Username</span>
                  <span className="font-medium">
                    {user.username || "(none)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">{joined}</span>
                </div>
                <div className="flex justify-between items-center pt-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Status
                    </p>
                    <span className="font-medium">
                      {user.status?.toUpperCase() || "ACTIVE"}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant={
                      user.status === "suspended" ? "outline" : "destructive"
                    }
                    onClick={handleToggleStatus}
                    disabled={updateStatus.isPending}
                    className="flex items-center gap-1"
                  >
                    <UserX className="h-3 w-3" />
                    {user.status === "suspended" ? "Reactivate" : "Suspend"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display">
                  Profile &amp; Activity
                </CardTitle>
                <CardDescription>
                  Public profile info and engagement summary.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Bio</p>
                  <p className="font-medium">
                    {user.profile.bio || "No bio set"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-medium">
                    {user.profile.location || "Not specified"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Links</p>
                  <p className="font-medium">{user.stats.links}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Views</p>
                  <p className="font-medium">{user.stats.views}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Clicks</p>
                  <p className="font-medium">{user.stats.clicks}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: quick stats + plan & billing */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Links</span>
                  <span className="font-semibold">{user.stats.links}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Views</span>
                  <span className="font-semibold">{user.stats.views}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Clicks</span>
                  <span className="font-semibold">{user.stats.clicks}</span>
                </div>
              </CardContent>
            </Card>

            {/* Plan & Billing */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Plan &amp; Billing
                </CardTitle>
                <CardDescription className="text-xs">
                  Manually configure this user&apos;s plan.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    Plan Name
                  </Label>
                  <Input
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="e.g. Free, Pro, Enterprise 2025"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    Status
                  </Label>
                  <select
                    className="w-full border border-border rounded px-2 py-1 text-sm bg-background"
                    value={planStatus}
                    onChange={(e) =>
                      setPlanStatus(
                        e.target.value as
                          | "active"
                          | "past_due"
                          | "canceled"
                          | "trialing"
                      )
                    }
                  >
                    <option value="active">Active</option>
                    <option value="past_due">Past due</option>
                    <option value="canceled">Canceled</option>
                    <option value="trialing">Trialing</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    Renewal Date
                  </Label>
                  <Input
                    type="datetime-local"
                    value={planRenewal}
                    onChange={(e) => setPlanRenewal(e.target.value)}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Leave empty if this is a lifetime or one-time plan.
                  </p>
                </div>
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={handlePlanSave}
                  disabled={updatePlan.isPending}
                >
                  Save Plan
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Button variant="outline" onClick={() => navigate("/admin/users")}>
          Back to Users
        </Button>
      </div>
    </AdminLayout>
  );
}