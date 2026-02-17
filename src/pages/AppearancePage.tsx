import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Palette, Type, Layout, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useAppearance, useUpdateAppearance } from "@/hooks/use-api-hooks";
import { useProfile } from "@/hooks/use-api-hooks";

const THEME_COLORS = [
  { name: "Coral", value: "#e8713a" },
  { name: "Ocean", value: "#0ea5e9" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Rose", value: "#e11d48" },
  { name: "Emerald", value: "#10b981" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Slate", value: "#475569" },
  { name: "Fuchsia", value: "#d946ef" },
];

const BG_STYLES = [
  { id: "solid", label: "Solid", preview: "bg-background" },
  { id: "gradient", label: "Gradient", preview: "bg-gradient-to-br from-primary/10 to-accent/10" },
  { id: "dots", label: "Dots", preview: "bg-background" },
  { id: "mesh", label: "Mesh", preview: "bg-gradient-to-tr from-primary/5 via-accent/10 to-primary/5" },
];

const FONTS = [
  { id: "inter", label: "Inter", family: "Inter, sans-serif" },
  { id: "dm-sans", label: "DM Sans", family: "'DM Sans', sans-serif" },
  { id: "space-grotesk", label: "Space Grotesk", family: "'Space Grotesk', sans-serif" },
  { id: "playfair", label: "Playfair", family: "'Playfair Display', serif" },
];

const BUTTON_STYLES = [
  { id: "rounded", label: "Rounded", radius: "9999px" },
  { id: "soft", label: "Soft", radius: "12px" },
  { id: "square", label: "Square", radius: "4px" },
];

const LAYOUTS = [
  { id: "stack", label: "Stack", icon: Layout },
  { id: "grid", label: "Grid", icon: Layout },
];

export default function AppearancePage() {
  const { data: appearance, isLoading } = useAppearance();
  const updateAppearance = useUpdateAppearance();
  const { data: profile } = useProfile();

  const [accentColor, setAccentColor] = useState(THEME_COLORS[0].value);
  const [bgStyle, setBgStyle] = useState("solid");
  const [font, setFont] = useState("inter");
  const [buttonStyle, setButtonStyle] = useState("rounded");
  const [layout, setLayout] = useState("stack");
  const [darkMode, setDarkMode] = useState(false);
  const [hideAvatar, setHideAvatar] = useState(false);
  const [customBg, setCustomBg] = useState("#ffffff");

  useEffect(() => {
    if (appearance) {
      setAccentColor(appearance.accent_color);
      setBgStyle(appearance.bg_style);
      setCustomBg(appearance.custom_bg);
      setFont(appearance.font);
      setButtonStyle(appearance.button_style);
      setLayout(appearance.layout);
      setDarkMode(appearance.dark_mode);
      setHideAvatar(appearance.hide_avatar);
    }
  }, [appearance]);

  const selectedFont = FONTS.find((f) => f.id === font) || FONTS[0];
  const selectedRadius = BUTTON_STYLES.find((b) => b.id === buttonStyle)?.radius || "9999px";

  const handleSave = async () => {
    try {
      await updateAppearance.mutateAsync({
        accent_color: accentColor, bg_style: bgStyle, custom_bg: customBg,
        font, button_style: buttonStyle, layout, dark_mode: darkMode, hide_avatar: hideAvatar,
      });
      toast.success("Appearance settings saved");
    } catch { toast.error("Failed to save appearance"); }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-[500px] w-full rounded-lg" /></div>
      </DashboardLayout>
    );
  }

  const userName = profile?.name || "Your Name";
  const initials = userName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">Appearance</h2>
          <p className="text-muted-foreground mt-1">Customize how your public profile looks to visitors.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            {/* Accent color */}
            <Card>
              <CardHeader><CardTitle className="text-lg font-display flex items-center gap-2"><Palette className="h-4 w-4" /> Accent Color</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {THEME_COLORS.map((c) => (
                    <button key={c.name} onClick={() => setAccentColor(c.value)}
                      className="relative h-9 w-9 rounded-full border-2 transition-all"
                      style={{ backgroundColor: c.value, borderColor: accentColor === c.value ? c.value : "transparent" }}>
                      {accentColor === c.value && <Check className="h-4 w-4 text-white absolute inset-0 m-auto" />}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Custom</Label>
                  <Input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 w-14 p-0.5 cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-28 h-8 text-xs" />
                </div>
              </CardContent>
            </Card>

            {/* Background */}
            <Card>
              <CardHeader><CardTitle className="text-lg font-display">Background Style</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-4 gap-2">
                  {BG_STYLES.map((bg) => (
                    <button key={bg.id} onClick={() => setBgStyle(bg.id)}
                      className={`h-16 rounded-lg border-2 transition-all text-xs font-medium flex items-end justify-center pb-1.5 ${bgStyle === bg.id ? "border-primary" : "border-border hover:border-muted-foreground"} ${bg.preview}`}>
                      {bg.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Background Color</Label>
                  <Input type="color" value={customBg} onChange={(e) => setCustomBg(e.target.value)} className="h-8 w-14 p-0.5 cursor-pointer" />
                </div>
              </CardContent>
            </Card>

            {/* Font & Buttons */}
            <Card>
              <CardHeader><CardTitle className="text-lg font-display flex items-center gap-2"><Type className="h-4 w-4" /> Typography & Buttons</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Font Family</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FONTS.map((f) => (
                      <button key={f.id} onClick={() => setFont(f.id)}
                        className={`px-3 py-2.5 rounded-lg border text-sm transition-colors ${font === f.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}
                        style={{ fontFamily: f.family }}>{f.label}</button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>Button Style</Label>
                  <div className="flex gap-2">
                    {BUTTON_STYLES.map((b) => (
                      <button key={b.id} onClick={() => setButtonStyle(b.id)}
                        className={`flex-1 py-2 text-sm font-medium transition-colors border ${buttonStyle === b.id ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:border-muted-foreground"}`}
                        style={{ borderRadius: b.radius }}>{b.label}</button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Layout & toggles */}
            <Card>
              <CardHeader><CardTitle className="text-lg font-display flex items-center gap-2"><Layout className="h-4 w-4" /> Layout & Display</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Link Layout</Label>
                  <div className="flex gap-2">
                    {LAYOUTS.map((l) => (
                      <button key={l.id} onClick={() => setLayout(l.id)}
                        className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-colors ${layout === l.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}>{l.label}</button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">Use a dark background for your public page</p>
                  </div>
                  <Switch checked={darkMode} onCheckedChange={setDarkMode} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Hide Avatar</p>
                    <p className="text-xs text-muted-foreground">Don't show profile picture on public page</p>
                  </div>
                  <Switch checked={hideAvatar} onCheckedChange={setHideAvatar} />
                </div>
              </CardContent>
            </Card>

            <Button onClick={handleSave} className="gradient-primary text-primary-foreground" disabled={updateAppearance.isPending}>
              Save Appearance
            </Button>
          </div>

          {/* Live preview */}
          <div className="lg:col-span-2">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg font-display flex items-center gap-2"><Smartphone className="h-4 w-4" /> Preview</CardTitle>
                <CardDescription>Live preview of your public page</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-2xl border border-border overflow-hidden shadow-lg mx-auto"
                  style={{ width: 260, minHeight: 440, fontFamily: selectedFont.family, backgroundColor: darkMode ? "#1e293b" : customBg, color: darkMode ? "#f1f5f9" : "#1e293b" }}>
                  <div className="flex flex-col items-center pt-8 pb-4 px-4">
                    {!hideAvatar && (
                      <div className="h-16 w-16 rounded-full mb-3 flex items-center justify-center text-white text-xl font-bold" style={{ backgroundColor: accentColor }}>
                        {initials}
                      </div>
                    )}
                    <h3 className="text-sm font-bold">{userName}</h3>
                    <p className="text-[10px] opacity-60 mt-0.5">{profile?.bio || "Your bio here"}</p>
                  </div>
                  <div className={`px-4 pb-6 ${layout === "grid" ? "grid grid-cols-2 gap-2" : "space-y-2"}`}>
                    {["Portfolio", "Twitter / X", "YouTube", "Buy Me a Coffee"].map((link) => (
                      <div key={link} className="text-center py-2.5 text-xs font-medium border transition-colors cursor-pointer"
                        style={{ borderRadius: selectedRadius, borderColor: accentColor + "40", backgroundColor: accentColor + "10", color: darkMode ? "#f1f5f9" : "#1e293b" }}>
                        {link}
                      </div>
                    ))}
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
