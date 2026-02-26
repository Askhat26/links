import { Link } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MarketingLayout } from "@/components/MarketingLayout";
import { toast } from "sonner";
import { couponApi } from "@/lib/api";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

type Plan = {
  name: string;
  price: number; // numeric price in dollars
  period: string;
  desc: string;
  features: string[];
  cta: string;
  highlight: boolean;
};

const plans: Plan[] = [
  {
    name: "Free",
    price: 0,
    period: "forever",
    desc: "Perfect for getting started.",
    features: [
      "1 link page",
      "Unlimited links",
      "Basic themes",
      "QR code",
      "Basic analytics",
    ],
    cta: "Get Started Free",
    highlight: false,
  },
  {
    name: "Pro",
    price: 9,
    period: "/month",
    desc: "For creators who want more.",
    features: [
      "Everything in Free",
      "Custom themes & colors",
      "PDF business vCard",
      "Advanced analytics",
      "Priority support",
      "Custom backgrounds",
    ],
    cta: "Start Pro Trial",
    highlight: true,
  },
];

export default function PricingPage() {
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount_percent: number;
    expires_at: string;
  } | null>(null);
  const [validating, setValidating] = useState(false);

  // Calculate discounted price for a given plan
  function getDiscountedPrice(base: number): number {
    if (!appliedCoupon || base <= 0) return base;
    const discounted = base * (1 - appliedCoupon.discount_percent / 100);
    return Math.max(discounted, 0);
  }

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code.");
      return;
    }
    setValidating(true);
    try {
      const res = await couponApi.validate(couponCode.trim());
      setAppliedCoupon(res);
      toast.success(
        `Coupon ${res.code} applied: ${res.discount_percent}% off Pro plan.`
      );
    } catch (err: any) {
      setAppliedCoupon(null);
      toast.error(err.message || "Invalid or expired coupon code.");
    } finally {
      setValidating(false);
    }
  }

  return (
    <MarketingLayout>
      <section className="py-20 md:py-32">
        <div className="container max-w-5xl mx-auto px-4">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={0}
            className="text-center mb-16"
          >
            <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4">
              Choose Your Plan
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Start free, upgrade anytime. No hidden fees.
            </p>
          </motion.div>

          {/* Coupon input */}
          <motion.form
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={0.5}
            onSubmit={handleApplyCoupon}
            className="max-w-md mx-auto mb-10 space-y-2"
          >
            <Label htmlFor="coupon" className="text-sm font-medium">
              Have a coupon code?
            </Label>
            <div className="flex gap-2">
              <Input
                id="coupon"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) =>
                  setCouponCode(e.target.value.toUpperCase())
                }
              />
              <Button type="submit" disabled={validating}>
                {validating ? "Applying..." : "Apply"}
              </Button>
            </div>
            {appliedCoupon && (
              <p className="text-xs text-emerald-600 mt-1">
                Coupon{" "}
                <span className="font-semibold">
                  {appliedCoupon.code}
                </span>{" "}
                applied — {appliedCoupon.discount_percent}% off Pro plan.
              </p>
            )}
          </motion.form>

          {/* Plans */}
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {plans.map((p, i) => {
              const basePrice = p.price;
              const discounted = getDiscountedPrice(basePrice);
              const isDiscounted =
                appliedCoupon &&
                basePrice > 0 &&
                discounted !== basePrice;

              return (
                <motion.div
                  key={p.name}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  custom={i + 1}
                  className={`rounded-2xl p-8 border ${
                    p.highlight
                      ? "border-primary glow-primary bg-card"
                      : "border-border bg-card"
                  } relative`}
                >
                  {p.highlight && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full gradient-primary text-primary-foreground text-xs font-semibold">
                      Most Popular
                    </span>
                  )}
                  <h3 className="font-display text-xl font-bold mb-1">
                    {p.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {p.desc}
                  </p>
                  <div className="mb-6 flex items-baseline gap-2">
                    <span className="text-4xl font-display font-extrabold">
                      ${discounted.toFixed(0)}
                    </span>
                    <span className="text-muted-foreground text-sm ml-1">
                      {p.period}
                    </span>
                    {isDiscounted && (
                      <span className="text-xs text-muted-foreground line-through ml-2">
                        ${basePrice.toFixed(0)}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-3 mb-8">
                    {p.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    className={`w-full ${
                      p.highlight
                        ? "gradient-primary gradient-primary-hover border-0 text-primary-foreground"
                        : ""
                    }`}
                    variant={p.highlight ? "default" : "outline"}
                  >
                    <Link to="/register">
                      {p.cta}{" "}
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}