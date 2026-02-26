// src/pages/AppearancePage.tsx
import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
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
import {
  Palette,
  Sparkles,
  Type,
  Wand2,
  Smartphone,
  LayoutTemplate,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import {
  useAppearance,
  useUpdateAppearance,
  useProfile,
} from "@/hooks/use-api-hooks";
import type { AppearanceSettings } from "@/lib/api";

type ThemePresetId =
  | "minimal-black"
  | "neon-cyber"
  | "pastel-dream"
  | "sunset-vibes"
  | "aqua-glass";

type ThemePreset = {
  id: ThemePresetId;
  name: string;
  vibe: string;
  accent: string;
  gradientFrom: string;
  gradientTo: string;
  dark: boolean;
  bgStyle: "solid" | "gradient" | "mesh";
};

const THEME_PRESETS: ThemePreset[] = [
  {
    id: "minimal-black",
    name: "Minimal Black",
    vibe: "Moody, clean",
    accent: "#f97316",
    gradientFrom: "#020617",
    gradientTo: "#111827",
    dark: true,
    bgStyle: "solid",
  },
  {
    id: "neon-cyber",
    name: "Neon Cyber",
    vibe: "Gen‑Z, nightlife",
    accent: "#22d3ee",
    gradientFrom: "#0f172a",
    gradientTo: "#22c55e",
    dark: true,
    bgStyle: "gradient",
  },
  {
    id: "pastel-dream",
    name: "Pastel Dream",
    vibe: "Soft, creator",
    accent: "#fb7185",
    gradientFrom: "#fdf2f8",
    gradientTo: "#e0f2fe",
    dark: false,
    bgStyle: "gradient",
  },
  {
    id: "sunset-vibes",
    name: "Sunset Vibes",
    vibe: "Warm, aesthetic",
    accent: "#fb923c",
    gradientFrom: "#f97316",
    gradientTo: "#ec4899",
    dark: false,
    bgStyle: "gradient",
  },
  {
    id: "aqua-glass",
    name: "Aqua Glass",
    vibe: "Glassmorphism",
    accent: "#38bdf8",
    gradientFrom: "#0ea5e9",
    gradientTo: "#22c55e",
    dark: false,
    bgStyle: "mesh",
  },
];

export default function AppearancePage() {
  const { data: appearance, isLoading } = useAppearance();
  const updateAppearance = useUpdateAppearance();
  const { data: profile } = useProfile();

  // Local state synced from backend appearance
  const [accentColor, setAccentColor] = useState("#6366f1");
  const [gradientFrom, setGradientFrom] = useState("#6366f1");
  const [gradientTo, setGradientTo] = useState("#a855f7");
  const [font, setFont] = useState("inter");
  const [buttonStyle, setButtonStyle] = useState<"rounded" | "soft" | "square">(
    "rounded"
  );
  const [darkMode, setDarkMode] = useState(false);
  const [hideAvatar, setHideAvatar] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<ThemePresetId>(
    "pastel-dream"
  );

  // Sync initial state from backend appearance
  useEffect(() => {
    if (!appearance) return;

    setAccentColor(appearance.accent_color || "#6366f1");
    setDarkMode(appearance.dark_mode ?? false);
    setHideAvatar(appearance.hide_avatar ?? false); // use hide_avatar from type

    // Map button_style to our ids (we reuse "sm|md|lg|full" semantics)
    if (appearance.button_style === "sm") setButtonStyle("square");
    else if (appearance.button_style === "lg") setButtonStyle("soft");
    else setButtonStyle("rounded");

    // Pick a preset that roughly matches current style (best‑effort)
    const match = THEME_PRESETS.find(
      (p) => p.accent.toLowerCase() === appearance.accent_color?.toLowerCase()
    );
    if (match) {
      setSelectedPreset(match.id);
      setGradientFrom(match.gradientFrom);
      setGradientTo(match.gradientTo);
    }
  }, [appearance]);

  // Select preset and apply its style locally
  const handlePresetSelect = (preset: ThemePreset) => {
    setSelectedPreset(preset.id);
    setAccentColor(preset.accent);
    setGradientFrom(preset.gradientFrom);
    setGradientTo(preset.gradientTo);
    setDarkMode(preset.dark);
  };

  const handleSave = async () => {
    try {
      // Map our buttonStyle to backend-friendly values
      const mappedButtonStyle =
        buttonStyle === "square" ? "sm" : buttonStyle === "soft" ? "lg" : "full";

      const payload: Partial<AppearanceSettings> = {
        accent_color: accentColor,
        bg_style: "gradient", // treat presets as gradient here
        font,                  // frontend field
        button_style: mappedButtonStyle,
        dark_mode: darkMode,
        hide_avatar: hideAvatar,
      };

      await updateAppearance.mutateAsync(payload);
      toast.success("Appearance saved");
    } catch (err: any) {
      toast.error(err.message || "Failed to save appearance");
    }
  };

  const userName = profile?.name || "Your Name";
  const initials = useMemo(
    () =>
      userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    [userName]
  );

  const profileUrl = useMemo(
    () =>
      profile?.username
        ? `${window.location.origin}/${profile.username}`
        : `${window.location.origin}/demo`,
    [profile]
  );

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-[500px] w-full rounded-lg" />
        </div>
      </DashboardLayout>
    );
  }

  // Preview background
  const previewBg = {
    backgroundImage: `radial-gradient(circle at 0% 0%, ${gradientFrom}33 0, transparent 45%), radial-gradient(circle at 100% 0%, ${gradientTo}33 0, transparent 45%), linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
  };

  const fontFamilyMap: Record<string, string> = {
    inter: "Inter, system-ui, sans-serif",
    "space-grotesk": "'Space Grotesk', system-ui, sans-serif",
    "dm-sans": "'DM Sans', system-ui, sans-serif",
    playfair: "'Playfair Display', serif",
  };

  const radius =
    buttonStyle === "square" ? "0.75rem" : buttonStyle === "soft" ? "0.9rem" : "9999px";

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Appearance &amp; Vibes
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Choose a theme, then fine‑tune the vibe. Your page should feel like
              <span className="font-semibold"> you</span>.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Left: Theme presets + fine-tune controls */}
          <div className="xl:col-span-3 space-y-6">
            {/* Theme presets */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <LayoutTemplate className="h-4 w-4 text-primary" />
                  Theme presets
                </CardTitle>
                <CardDescription className="text-xs">
                  Pick a base look that matches your aesthetic. You can tweak
                  colors and fonts after.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = preset.id === selectedPreset;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetSelect(preset)}
                        className={`relative group rounded-2xl overflow-hidden border transition-all text-left ${
                          isSelected
                            ? "border-primary shadow-lg shadow-primary/30 scale-[1.02]"
                            : "border-border hover:border-primary/40 hover:shadow-md"
                        }`}
                        style={{
                          backgroundImage:
                            preset.bgStyle === "solid"
                              ? "none"
                              : `linear-gradient(135deg, ${preset.gradientFrom}, ${preset.gradientTo})`,
                          backgroundColor:
                            preset.bgStyle === "solid"
                              ? preset.gradientFrom
                              : undefined,
                        }}
                      >
                        {/* Fake phone preview */}
                        <div className="aspect-[9/16] flex flex-col justify-between p-3 text-xs text-white/90">
                          <div className="flex flex-col items-center pt-2">
                            <div className="h-8 w-8 rounded-full border border-white/60 mb-1 bg-black/30 flex items-center justify-center text-[10px] font-bold">
                              {initials}
                            </div>
                            <span className="truncate max-w-[80px] text-[10px] font-semibold">
                              {userName}
                            </span>
                            <span className="text-[9px] opacity-70">
                              @{profile?.username || "username"}
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            <div
                              className="h-1.5 w-full bg-white/65 rounded-full"
                              style={{ borderRadius: radius }}
                            />
                            <div
                              className="h-1.5 w-full bg-white/40 rounded-full"
                              style={{ borderRadius: radius }}
                            />
                            <div
                              className="h-1.5 w-4/5 bg-white/30 rounded-full"
                              style={{ borderRadius: radius }}
                            />
                          </div>
                        </div>
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                        {isSelected && (
                          <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white">
                            <Wand2 className="h-3 w-3" />
                            Selected
                          </div>
                        )}
                        <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between px-2 py-1 text-[9px] text-white/80 bg-black/30 backdrop-blur-sm rounded-full">
                          <span className="font-medium">{preset.name}</span>
                          <span className="opacity-70 truncate max-w-[60px]">
                            {preset.vibe}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Fine-tune section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  Fine‑tune your vibe
                </CardTitle>
                <CardDescription className="text-xs">
                  Customize colors, typography and layout details to make the
                  theme feel even more you.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Gradient editor */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-primary" />
                    Gradient background
                  </p>
                  <div className="flex flex-wrap gap-4 items-center">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">
                        From
                      </Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={gradientFrom}
                          onChange={(e) => setGradientFrom(e.target.value)}
                          className="h-9 w-9 rounded border border-border cursor-pointer"
                        />
                        <Input
                          value={gradientFrom}
                          onChange={(e) => setGradientFrom(e.target.value)}
                          className="w-28 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-muted-foreground">
                        To
                      </Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={gradientTo}
                          onChange={(e) => setGradientTo(e.target.value)}
                          className="h-9 w-9 rounded border border-border cursor-pointer"
                        />
                        <Input
                          value={gradientTo}
                          onChange={(e) => setGradientTo(e.target.value)}
                          className="w-28 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="hidden sm:block flex-1 min-w-[120px]">
                      <div
                        className="h-10 w-full rounded-full border border-border"
                        style={{
                          backgroundImage: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Accent color */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Palette className="h-3 w-3 text-primary" />
                    Accent color
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="h-9 w-9 rounded border border-border cursor-pointer"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-28 text-xs font-mono"
                    />
                    <span className="text-[11px] text-muted-foreground">
                      Buttons & links will use this color.
                    </span>
                  </div>
                </div>

                {/* Typography & buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Type className="h-3 w-3 text-primary" />
                      Font
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "inter", label: "Inter" },
                        { id: "space-grotesk", label: "Space Grotesk" },
                        { id: "dm-sans", label: "DM Sans" },
                        { id: "playfair", label: "Playfair" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFont(f.id)}
                          className={`px-3 py-1.5 rounded-full border text-xs transition-colors ${
                            font === f.id
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border text-muted-foreground hover:border-primary/50"
                          }`}
                          style={{ fontFamily: fontFamilyMap[f.id] }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Button shape
                    </p>
                    <div className="flex gap-2">
                      {[
                        { id: "square" as const, label: "Square" },
                        { id: "soft" as const, label: "Soft" },
                        { id: "rounded" as const, label: "Pill" },
                      ].map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setButtonStyle(b.id)}
                          className={`flex-1 py-1.5 text-xs rounded-full border transition-colors ${
                            buttonStyle === b.id
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border text-muted-foreground hover:border-primary/50"
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">
                        Dark mode
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Use a darker palette for your page.
                      </p>
                    </div>
                    <Switch
                      checked={darkMode}
                      onCheckedChange={setDarkMode}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">
                        Hide avatar
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Don&apos;t show your profile picture.
                      </p>
                    </div>
                    <Switch
                      checked={hideAvatar}
                      onCheckedChange={setHideAvatar}
                    />
                  </div>
                </div>

                <div className="pt-3">
                  <Button
                    onClick={handleSave}
                    className="gradient-primary text-primary-foreground"
                    disabled={updateAppearance.isPending}
                  >
                    Save appearance
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Animated preview with QR code */}
          <div className="xl:col-span-2">
            <Card className="sticky top-6 overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-primary" />
                  Live preview
                </CardTitle>
                <CardDescription className="text-xs">
                  This is how your public page will feel on mobile. Scan the QR
                  at the bottom to open it.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center">
                  <div
                    className="relative w-[260px] h-[520px] rounded-[2.2rem] border border-border shadow-2xl overflow-hidden"
                    style={{
                      fontFamily:
                        fontFamilyMap[font] || fontFamilyMap["inter"],
                    }}
                  >
                    {/* Animated gradient background */}
                    <div className="absolute inset-0 brightness-110" style={previewBg} />
                    {/* Blurry blobs for glassmorphism */}
                    <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-0 -right-12 w-40 h-40 bg-black/20 rounded-full blur-3xl animate-pulse" />

                    {/* Content */}
                    <div className="relative z-10 flex flex-col h-full px-5 pt-8 pb-4 text-sm text-slate-50">
                      {/* Top section */}
                      <div className="flex flex-col items-center gap-1 mb-5">
                        {!hideAvatar && (
                          <div className="h-16 w-16 rounded-full border border-white/60 shadow-lg mb-2 bg-black/30 flex items-center justify-center text-xl font-bold">
                            {initials}
                          </div>
                        )}
                        <h3 className="text-sm font-semibold truncate max-w-[180px]">
                          {userName}
                        </h3>
                        <p className="text-[10px] opacity-80 truncate max-w-[180px]">
                          @{profile?.username || "username"} ·{" "}
                          {profile?.bio || "Creator & dreamer"}
                        </p>
                      </div>

                      {/* Links */}
                      <div className="flex-1 space-y-2">
                        {["Portfolio", "Instagram", "Contact"].map((label) => (
                          <button
                            key={label}
                            type="button"
                            className="w-full py-2 text-[11px] font-medium border border-white/60 bg-white/20 backdrop-blur-md hover:bg-white/30 transition-colors"
                            style={{
                              borderRadius: radius,
                              color: darkMode ? "#e5e7eb" : "#0f172a",
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {/* QR code at bottom */}
                      <div className="mt-4 flex flex-col items-center gap-1">
                        <div className="bg-white/90 rounded-xl p-1 shadow-md">
                          <QRCodeCanvas
                            value={profileUrl}
                            size={72}
                            bgColor="#ffffff"
                            fgColor="#0f172a"
                            level="M"
                          />
                        </div>
                        <p className="text-[10px] text-slate-100/80 mt-0.5">
                          Scan to open your page
                        </p>
                      </div>
                    </div>

                    {/* Accent border glow */}
                    <div
                      className="absolute inset-0 pointer-events-none border-[2px] rounded-[2.2rem] opacity-60"
                      style={{ borderColor: accentColor }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}