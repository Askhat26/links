// src/pages/ForgotPasswordPage.tsx
import { Link } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MarketingLayout } from "@/components/MarketingLayout";
import { toast } from "sonner";
import { authApi } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email); // -> POST /api/auth/forgot-password
      setSent(true);
      toast.success("Reset link sent to your email.");
    } catch {
      // Even on error, behave as if success (security best practice)
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MarketingLayout>
      <section className="flex items-center justify-center min-h-[calc(100vh-8rem)] px-4 py-16">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-10 h-10 rounded-lg gradient-primary flex items-center justify-center mb-2">
              <span className="text-primary-foreground font-display font-bold text-sm">
                L
              </span>
            </div>
            <CardTitle className="font-display text-2xl">
              Reset your password
            </CardTitle>
            <CardDescription>
              {sent
                ? "Check your inbox for a reset link."
                : "Enter the email tied to your account and we'll send reset instructions."}
            </CardDescription>
          </CardHeader>

          {!sent ? (
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-4">
                <Button
                  type="submit"
                  className="w-full gradient-primary gradient-primary-hover border-0 text-primary-foreground"
                  disabled={loading}
                >
                  {loading ? "Sending…" : "Send Reset Link"}
                </Button>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to login
                </Link>
              </CardFooter>
            </form>
          ) : (
            <CardFooter className="flex-col gap-4 pt-2">
              <p className="text-sm text-muted-foreground text-center">
                If an account exists for{" "}
                <span className="font-medium text-foreground">{email}</span>,
                you'll receive an email shortly.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-1 text-sm text-primary font-medium hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to login
              </Link>
            </CardFooter>
          )}
        </Card>
      </section>
    </MarketingLayout>
  );
}