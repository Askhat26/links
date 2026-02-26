// src/pages/AdminOverviewPage.tsx
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { AdminLayout } from "@/components/AdminLayout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Link2, BarChart3, TicketPercent } from "lucide-react";

export default function AdminOverviewPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: adminApi.getOverview,
  });

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-[300px] w-full rounded-lg" />
        </div>
      </AdminLayout>
    );
  }

  if (isError || !data) {
    return (
      <AdminLayout>
        <p className="text-muted-foreground">Failed to load admin overview.</p>
      </AdminLayout>
    );
  }

  const { totals, analytics } = data;

  const statCards = [
    { label: "Total Users", value: totals.users, icon: Users },
    { label: "Total Links", value: totals.links, icon: Link2 },
    { label: "Total Events", value: totals.events, icon: BarChart3 },
    { label: "Coupons", value: totals.coupons, icon: TicketPercent },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">
            Admin Dashboard
          </h2>
          <p className="text-muted-foreground mt-1">
            Global overview of all creators and activity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <Card key={s.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {s.label}
                </CardTitle>
                <s.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {s.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Global Analytics
            </CardTitle>
            <CardDescription>
              Aggregate views, clicks, and QR scans across all creators.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                Total Views
              </p>
              <p className="text-xl font-semibold text-foreground">
                {analytics.total_views}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                Total Clicks
              </p>
              <p className="text-xl font-semibold text-foreground">
                {analytics.total_clicks}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                QR Scans
              </p>
              <p className="text-xl font-semibold text-foreground">
                {analytics.total_qr_scans}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}