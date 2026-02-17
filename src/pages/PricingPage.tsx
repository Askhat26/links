import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/MarketingLayout";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Perfect for getting started.",
    features: ["1 link page", "Unlimited links", "Basic themes", "QR code", "Basic analytics"],
    cta: "Get Started Free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    desc: "For creators who want more.",
    features: ["Everything in Free", "Custom themes & colors", "PDF business vCard", "Advanced analytics", "Priority support", "Custom backgrounds"],
    cta: "Start Pro Trial",
    highlight: true,
  },
];

export default function PricingPage() {
  return (
    <MarketingLayout>
      <section className="py-20 md:py-32">
        <div className="container max-w-5xl mx-auto px-4">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0} className="text-center mb-16">
            <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4">Choose Your Plan</h1>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">Start free, upgrade anytime. No hidden fees.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {plans.map((p, i) => (
              <motion.div key={p.name} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1}
                className={`rounded-2xl p-8 border ${p.highlight ? "border-primary glow-primary bg-card" : "border-border bg-card"} relative`}>
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full gradient-primary text-primary-foreground text-xs font-semibold">
                    Most Popular
                  </span>
                )}
                <h3 className="font-display text-xl font-bold mb-1">{p.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{p.desc}</p>
                <div className="mb-6">
                  <span className="text-4xl font-display font-extrabold">{p.price}</span>
                  <span className="text-muted-foreground text-sm ml-1">{p.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className={`w-full ${p.highlight ? "gradient-primary gradient-primary-hover border-0 text-primary-foreground" : ""}`} variant={p.highlight ? "default" : "outline"}>
                  <Link to="/register">{p.cta} <ArrowRight className="ml-2 w-4 h-4" /></Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
