import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link2, Eye, MousePointerClick, TrendingUp } from "lucide-react";
import { useDashboardOverview } from "@/hooks/use-api-hooks";
import { useAuth } from "@/hooks/use-auth";

const ICON_MAP = [Link2, Eye, MousePointerClick, TrendingUp];

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboardOverview();

  const stats = data
    ? [
        { label: "Total Links", value: String(data.stats.totalLinks), icon: Link2, change: data.stats.linksChange },
        { label: "Total Views", value: data.stats.totalViews.toLocaleString(), icon: Eye, change: data.stats.viewsChange },
        { label: "Total Clicks", value: data.stats.totalClicks.toLocaleString(), icon: MousePointerClick, change: data.stats.clicksChange },
        { label: "Click Rate", value: `${data.stats.clickRate}%`, icon: TrendingUp, change: data.stats.rateChange },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
          </h2>
          <p className="text-muted-foreground mt-1">
            Here's an overview of your link performance.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2"><Skeleton className="h-4 w-24" /></CardHeader>
                  <CardContent><Skeleton className="h-8 w-16" /><Skeleton className="h-3 w-32 mt-2" /></CardContent>
                </Card>
              ))
            : stats.map((stat) => (
                <Card key={stat.label}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                  </CardContent>
                </Card>
              ))}
        </div>

        {/* Recent Links */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">Top Performing Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-lg" />
                  ))
                : (data?.recentLinks || []).map((link, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{link.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{link.url}</p>
                      </div>
                      <div className="text-sm font-semibold text-foreground ml-4 shrink-0">
                        {link.clicks} clicks
                      </div>
                    </div>
                  ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
