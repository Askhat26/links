import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ExternalLink,
  Download,
} from "lucide-react";
import { publicApi } from "@/lib/api";

// Simple fade-up animation
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function PublicLinkPage() {
  const { username } = useParams<{ username: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["public-profile", username],
    queryFn: () => publicApi.getProfile(username!),
    enabled: !!username,
  });

  if (!username) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <p className="text-muted-foreground">No username provided.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <p className="text-muted-foreground">Loading profile…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="text-center">
          <h1 className="mb-2 text-3xl font-bold">Page not found</h1>
          <p className="mb-4 text-muted-foreground">
            We couldn&apos;t find a profile for @{username}.
          </p>
          <a href="/" className="text-primary underline hover:text-primary/90">
            Return to Home
          </a>
        </div>
      </div>
    );
  }

  const { name, bio, avatar_url, appearance, links } = data;

  // Basic theming from appearance settings
  const accent = appearance.accent_color || "#e8713a";
  const dark = appearance.dark_mode;
  const bg =
    appearance.bg_style === "gradient"
      ? `linear-gradient(160deg, ${accent} 0%, ${accent}80 50%, ${accent}40 100%)`
      : appearance.bg_style === "mesh"
      ? `radial-gradient(circle at 0% 0%, ${accent}20 0, transparent 50%), radial-gradient(circle at 100% 100%, ${accent}30 0, transparent 50%), ${dark ? "#020617" : "#f8fafc"}`
      : dark
      ? "#020617"
      : "#f8fafc";

  const buttonBg = dark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.9)";
  const buttonText = dark ? "#f9fafb" : "#0f172a";
  const buttonBorder = dark ? "rgba(148,163,184,0.5)" : "rgba(148,163,184,0.5)";
  const textColor = dark ? "#f9fafb" : "#0f172a";

  const initials =
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  const handleLinkClick = async (linkId: string, url: string) => {
    try {
      await publicApi.recordClick(username, linkId);
    } catch {
      // ignore errors; still open link
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start py-12 px-4"
      style={{ background: bg }}
    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="w-full max-w-md flex flex-col items-center"
      >
        {/* Avatar */}
        {appearance.hide_avatar ? null : avatar_url ? (
          <img
            src={avatar_url}
            alt={name}
            className="w-24 h-24 rounded-full object-cover border-4 shadow-lg mb-4"
            style={{ borderColor: "rgba(255,255,255,0.4)" }}
          />
        ) : (
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold mb-4 shadow-lg"
            style={{
              backgroundColor: accent,
              color: "#ffffff",
              border: "4px solid rgba(255,255,255,0.4)",
            }}
          >
            {initials}
          </div>
        )}

        {/* Name & Bio */}
        <h1
          className="text-2xl font-display font-bold mb-1"
          style={{ color: textColor }}
        >
          {name}
        </h1>
        <p
          className="text-sm text-center mb-6 max-w-xs opacity-80"
          style={{ color: textColor }}
        >
          {bio || "This user hasn't written a bio yet."}
        </p>

        {/* Links */}
        <div className="w-full space-y-3">
          {links.map((l, i) => (
            <motion.button
              key={l.id}
              type="button"
              onClick={() => handleLinkClick(l.id, l.url)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="flex items-center gap-3 w-full px-5 py-4 rounded-xl backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-lg"
              style={{
                background: buttonBg,
                border: `1px solid ${buttonBorder}`,
                color: buttonText,
              }}
            >
              <span className="flex-1 font-medium text-sm text-left">
                {l.title}
              </span>
              <ExternalLink className="w-4 h-4 opacity-60" />
            </motion.button>
          ))}
        </div>

        {/* PDF Download (optional; currently just a placeholder) */}
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium backdrop-blur-sm transition-all hover:scale-[1.02]"
          style={{
            background: buttonBg,
            border: `1px solid ${buttonBorder}`,
            color: buttonText,
          }}
          onClick={() => {
            // You can later link this to a public PDF card if desired
            window.alert("PDF card download is not implemented for public view yet.");
          }}
        >
          <Download className="w-4 h-4" />
          Download My Business Card
        </motion.button>

        <p
          className="mt-10 text-xs opacity-40"
          style={{ color: textColor }}
        >
          Powered by{" "}
          <a href="/" className="underline">
            Linkora
          </a>
        </p>
      </motion.div>
    </div>
  );
}