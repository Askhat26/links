import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Link2, QrCode, FileText, BarChart3, Users, Briefcase, Palette, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/MarketingLayout";
import heroImage from "@/assets/hero-phone-mockup.png";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

const steps = [
  { num: "01", title: "Sign up & pick your URL", desc: "Claim your unique link in seconds." },
  { num: "02", title: "Add links & customize", desc: "Design your page with colors, themes & more." },
  { num: "03", title: "Share everywhere", desc: "Share your link, QR code, or PDF business card." },
];

const features = [
  { icon: Link2, title: "Custom Link Page", desc: "Showcase all your important links on a single, beautiful page." },
  { icon: QrCode, title: "QR Code Sharing", desc: "Generate a scannable QR code that opens your page instantly." },
  { icon: FileText, title: "PDF Business Card", desc: "Download a professional PDF vCard you can print or send." },
  { icon: BarChart3, title: "Analytics", desc: "Track page views, link clicks, QR scans, and PDF downloads." },
];

const useCases = [
  { icon: Sparkles, title: "Creators & Influencers", desc: "One link for all your content — videos, music, merch, and more." },
  { icon: Briefcase, title: "Small Businesses", desc: "Share your menu, booking page, reviews, and socials in one place." },
  { icon: Users, title: "Freelancers", desc: "Portfolio, contact info, and booking — all behind a single URL." },
];

export default function LandingPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        <div className="container max-w-6xl mx-auto px-4 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Your link-in-bio, reimagined
              </span>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6">
                One Link.{" "}
                <span className="text-gradient">All Your Content.</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg">
                Create a single page with all your links, share it in your bio, and let visitors download your digital business card or reach you via QR code.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" asChild className="gradient-primary gradient-primary-hover border-0 text-primary-foreground px-8 glow-primary">
                  <Link to="/register">Get Started Free <ArrowRight className="ml-2 w-4 h-4" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/login">Log In</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.6 }} className="flex justify-center">
              <div className="relative">
                <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl" />
                <img src={heroImage} alt="Linkora phone mockup showing a link-in-bio page" className="relative w-64 md:w-80 animate-float drop-shadow-2xl" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28">
        <div className="container max-w-6xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-md mx-auto">Get set up in under a minute. No credit card required.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <motion.div key={s.num} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="text-center md:text-left">
                <span className="text-gradient font-display text-5xl font-extrabold">{s.num}</span>
                <h3 className="font-display font-bold text-lg mt-3 mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-28 surface-dark">
        <div className="container max-w-6xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-surface-dark-foreground/60 max-w-md mx-auto">Powerful features to make your online presence unforgettable.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="p-6 rounded-2xl bg-surface-dark-foreground/5 border border-surface-dark-foreground/10 hover:border-primary/40 transition-colors group">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <h3 className="font-display font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-surface-dark-foreground/60">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 md:py-28">
        <div className="container max-w-6xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Built For Everyone</h2>
            <p className="text-muted-foreground max-w-md mx-auto">Whether you're a creator, business, or freelancer — Linkora fits your workflow.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {useCases.map((u, i) => (
              <motion.div key={u.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="p-8 rounded-2xl bg-card border border-border hover:shadow-lg hover:shadow-primary/5 transition-all">
                <u.icon className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-display font-bold text-lg mb-2">{u.title}</h3>
                <p className="text-sm text-muted-foreground">{u.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 md:py-28 bg-muted/50">
        <div className="container max-w-6xl mx-auto px-4 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">Free and Pro plans available. Upgrade anytime.</p>
            <Button size="lg" variant="outline" asChild>
              <Link to="/pricing">View Full Pricing <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-28">
        <div className="container max-w-3xl mx-auto px-4 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Ready to centralize your online presence?</h2>
            <p className="text-muted-foreground mb-8">Join thousands of creators sharing smarter with Linkora.</p>
            <Button size="lg" asChild className="gradient-primary gradient-primary-hover border-0 text-primary-foreground px-10 glow-primary">
              <Link to="/register">Create Your Link Page <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
