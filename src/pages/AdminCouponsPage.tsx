// src/pages/AdminCouponsPage.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, type Coupon } from "@/lib/api";
import { AdminLayout } from "@/components/AdminLayout"; // <-- use AdminLayout, not DashboardLayout
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Percent, Calendar, Tag, Trash2 } from "lucide-react";

export default function AdminCouponsPage() {
  const qc = useQueryClient();

  const { data: coupons, isLoading } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: adminApi.getCoupons,
  });

  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(10);
  const [expiresAtLocal, setExpiresAtLocal] = useState(""); // datetime-local string

  const createCoupon = useMutation({
    mutationFn: (data: {
      code: string;
      discountPercent: number;
      expiresAt: string;
    }) => adminApi.createCoupon(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-coupons"] });
    },
  });

  const updateCoupon = useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) => adminApi.updateCoupon(id, { isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-coupons"] });
    },
  });

  const deleteCoupon = useMutation({
    mutationFn: (id: string) => adminApi.deleteCoupon(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-coupons"] });
    },
  });

  const handleCreate = async () => {
    if (!code.trim()) {
      toast.error("Coupon code is required");
      return;
    }
    if (!expiresAtLocal) {
      toast.error("Expiry date/time is required");
      return;
    }

    const dp = Number(discountPercent);
    if (!Number.isFinite(dp) || dp < 1 || dp > 100) {
      toast.error("Discount must be between 1% and 100%");
      return;
    }

    const expiresAtIso = new Date(expiresAtLocal).toISOString();

    try {
      await createCoupon.mutateAsync({
        code,
        discountPercent: dp,
        expiresAt: expiresAtIso,
      });
      toast.success("Coupon created");
      setCode("");
      setDiscountPercent(10);
      setExpiresAtLocal("");
    } catch (err: any) {
      toast.error(err.message || "Failed to create coupon");
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      await updateCoupon.mutateAsync({
        id: coupon.id,
        isActive: !coupon.is_active,
      });
      toast.success("Coupon updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to update coupon");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      await deleteCoupon.mutateAsync(id);
      toast.success("Coupon deleted");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete coupon");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">
            Coupons
          </h2>
          <p className="text-muted-foreground mt-1">
            Create and manage discount codes for your pricing. Each user can
            only use a coupon once.
          </p>
        </div>

        {/* Create form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Create Coupon
            </CardTitle>
            <CardDescription>
              Define a coupon code, discount percentage, and expiry.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="c-code">Coupon Code</Label>
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="c-code"
                    placeholder="SUMMER20"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="c-discount">Discount (%)</Label>
                <div className="flex items-center gap-2">
                  <Percent className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="c-discount"
                    type="number"
                    min={1}
                    max={100}
                    value={discountPercent}
                    onChange={(e) =>
                      setDiscountPercent(Number(e.target.value) || 0)
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="c-expires">Expires At</Label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="c-expires"
                    type="datetime-local"
                    value={expiresAtLocal}
                    onChange={(e) => setExpiresAtLocal(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleCreate}
              className="gradient-primary text-primary-foreground"
              disabled={createCoupon.isPending}
            >
              Create Coupon
            </Button>
          </CardContent>
        </Card>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-display">
              Existing Coupons
            </CardTitle>
            <CardDescription>
              Toggle active state, see usage, or delete coupons.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <>
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </>
            ) : !coupons || coupons.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No coupons created yet.
              </p>
            ) : (
              <div className="space-y-2">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-card"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {c.code}
                        </span>
                        {!c.is_active && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {c.discount_percent}% off · Expires{" "}
                        {new Date(c.expires_at).toLocaleString()} · Used by{" "}
                        <span className="font-semibold">
                          {c.usage_count ?? 0}
                        </span>{" "}
                        users
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">
                          Active
                        </span>
                        <Switch
                          checked={c.is_active}
                          onCheckedChange={() => handleToggleActive(c)}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(c.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}