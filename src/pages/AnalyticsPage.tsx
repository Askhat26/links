import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, MousePointerClick, QrCode, FileText, TrendingUp, TrendingDown } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { useAnalytics } from "@/hooks/use-api-hooks";

const PIE_COLORS = ["hsl(16,85%,61%)", "hsl(33,100%,62%)", "hsl(200,85%,55%)", "hsl(150,60%,45%)"];

export default function AnalyticsPage() {
  const [range, setRange] = useState("7d");
  const { data, isLoading } = useAnalytics(range);

  const statCards = data
    ? [
        { label: "Total Views", value: data.overview.totalViews.toLocaleString(), change: data.overview.viewsChange, up: !data.overview.viewsChange.startsWith("-"), icon: Eye },
        { label: "Total Clicks", value: data.overview.totalClicks.toLocaleString(), change: data.overview.clicksChange, up: !data.overview.clicksChange.startsWith("-"), icon: MousePointerClick },
        { label: "QR Scans", value: data.overview.qrScans.toLocaleString(), change: data.overview.qrChange, up: !data.overview.qrChange.startsWith("-"), icon: QrCode },
        { label: "PDF Downloads", value: data.overview.pdfDownloads.toLocaleString(), change: data.overview.pdfChange, up: !data.overview.pdfChange.startsWith("-"), icon: FileText },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold font-display text-foreground">Analytics</h2>
            <p className="text-muted-foreground mt-1">Track your profile performance and link engagement.</p>
          </div>
          <Tabs value={range} onValueChange={setRange}>
            <TabsList>
              <TabsTrigger value="7d">7 Days</TabsTrigger>
              <TabsTrigger value="4w">4 Weeks</TabsTrigger>
              <TabsTrigger value="6m">6 Months</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="pt-5 pb-4 px-5"><Skeleton className="h-4 w-24 mb-2" /><Skeleton className="h-8 w-16" /></CardContent></Card>
              ))
            : statCards.map((s) => (
                <Card key={s.label}>
                  <CardContent className="pt-5 pb-4 px-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                      <s.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold text-foreground">{s.value}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {s.up ? <TrendingUp className="h-3 w-3 text-emerald-500" /> : <TrendingDown className="h-3 w-3 text-destructive" />}
                      <span className={`text-xs font-medium ${s.up ? "text-emerald-500" : "text-destructive"}`}>{s.change}</span>
                      <span className="text-xs text-muted-foreground">vs last period</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
        </div>

        {isLoading ? (
          <Skeleton className="h-[340px] w-full rounded-lg" />
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Area chart */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Views & Clicks</CardTitle>
                  <CardDescription>Performance over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={data?.timeSeries || []}>
                      <defs>
                        <linearGradient id="gViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(16,85%,61%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(16,85%,61%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gClicks" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(33,100%,62%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(33,100%,62%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                      <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                      <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                      <Area type="monotone" dataKey="views" stroke="hsl(16,85%,61%)" fill="url(#gViews)" strokeWidth={2} />
                      <Area type="monotone" dataKey="clicks" stroke="hsl(33,100%,62%)" fill="url(#gClicks)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Pie chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Traffic Sources</CardTitle>
                  <CardDescription>Where visitors come from</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={data?.sources || []} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                        {(data?.sources || []).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-3 mt-3 justify-center">
                    {(data?.sources || []).map((s, i) => (
                      <div key={s.name} className="flex items-center gap-1.5 text-xs">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="text-muted-foreground">{s.name}</span>
                        <span className="font-medium text-foreground">{s.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top links bar chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Top Performing Links</CardTitle>
                  <CardDescription>Clicks per link this period</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={data?.topLinks || []} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} className="text-muted-foreground" />
                      <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                      <Bar dataKey="clicks" fill="hsl(16,85%,61%)" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Top links list */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Link Performance</CardTitle>
                  <CardDescription>Detailed breakdown with trends</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(data?.topLinks || []).map((link, i) => (
                    <div key={link.name} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-muted-foreground w-5">#{i + 1}</span>
                        <span className="text-sm font-medium text-foreground">{link.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-foreground">{link.clicks}</span>
                        <Badge variant={link.trend > 0 ? "default" : "destructive"} className="text-[10px] px-1.5 py-0">
                          {link.trend > 0 ? "+" : ""}{link.trend}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
