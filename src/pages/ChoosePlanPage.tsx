// src/pages/ChoosePlanPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { profileApi } from "@/lib/api";
import { MarketingLayout } from "@/components/MarketingLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight } from "lucide-react";
import { toast } from "sonner";

type PlanId = "starter" | "pro" | "premium";

const PLANS: {
  id: PlanId;
  name: string;
  price: string;
  badge?: string;
  description: string;
  features: string[];
}[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$0 / month",
    description: "Perfect to get started with a simple link page.",
    features: ["1 link page", "Unlimited links", "Basic themes", "Basic analytics"],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9 / month",
    badge: "Most Popular",
    description: "For serious creators and small businesses.",
    features: [
      "Everything in Starter",
      "Custom themes & colors",
      "PDF business card",
      "Advanced analytics",
      "Priority support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "$29 / month",
    description: "For agencies and power users managing multiple brands.",
    features: [
      "Everything in Pro",
      "Multiple link pages",
      "Team access (coming soon)",
      "Custom branding & domains",
    ],
  },
];

export default function ChoosePlanPage() {
  const [selected, setSelected] = useState<PlanId>("starter");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleContinue = async () => {
    const plan = PLANS.find((p) => p.id === selected);
    if (!plan) {
      toast.error("Please select a plan");
      return;
    }

    try {
      setSaving(true);
      // Use the human-readable name as the plan value stored in DB
      await profileApi.updatePlan(plan.name);
      toast.success(`Plan set to ${plan.name}`);
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Failed to save plan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <MarketingLayout>
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-3">
              Choose your plan
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              Pick the plan that best matches where you are today. You can always change it later.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map((plan) => {
              const isSelected = plan.id === selected;
              return (
                <Card
                  key={plan.id}
                  className={`relative cursor-pointer transition-all ${
                    isSelected ? "border-primary shadow-lg shadow-primary/10" : "border-border hover:border-primary/40"
                  }`}
                  onClick={() => setSelected(plan.id)}
                >
                  {plan.badge && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs px-2 py-0.5">
                      {plan.badge}
                    </Badge>
                  )}
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-lg font-display">
                      <span>{plan.name}</span>
                      {isSelected && (
                        <span className="flex items-center gap-1 text-xs text-primary">
                          <Check className="h-3 w-3" /> Selected
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription className="text-sm text-foreground">
                      {plan.price}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-muted-foreground">
                      {plan.description}
                    </p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-1.5">
                          <Check className="h-3 w-3 text-primary" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="mt-8 flex justify-center">
            <Button
              size="lg"
              disabled={saving}
              onClick={handleContinue}
              className="gradient-primary gradient-primary-hover border-0 text-primary-foreground px-8"
            >
              {saving ? "Saving..." : "Continue to dashboard"}
              {!saving && <ArrowRight className="h-4 w-4 ml-2" />}
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}