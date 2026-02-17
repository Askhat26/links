import { useState, useRef } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { useProfile } from "@/hooks/use-api-hooks";

const COLOR_PRESETS = [
  { label: "Dark", fg: "#1e293b", bg: "#ffffff" },
  { label: "Primary", fg: "#e8713a", bg: "#ffffff" },
  { label: "Accent", fg: "#f59e42", bg: "#ffffff" },
  { label: "Inverted", fg: "#ffffff", bg: "#1e293b" },
];

export default function QrCodePage() {
  const { data: profile } = useProfile();
  const profileUrl = profile?.username
    ? `${window.location.origin}/${profile.username}`
    : `${window.location.origin}/demo`;

  const [fgColor, setFgColor] = useState("#1e293b");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState(256);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    const canvas = canvasRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "qr-code.png";
    a.click();
    toast.success("QR code downloaded");
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">QR Code</h2>
          <p className="text-muted-foreground mt-1">Generate a QR code for your public profile link.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-lg font-display">Preview</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
              <div ref={canvasRef} className="p-6 rounded-xl border border-border" style={{ backgroundColor: bgColor }}>
                <QRCodeCanvas value={profileUrl} size={size} fgColor={fgColor} bgColor={bgColor} level="H" includeMargin={false} />
              </div>
              <div className="flex items-center gap-2 w-full max-w-sm">
                <Input value={profileUrl} readOnly className="text-sm" />
                <Button variant="outline" size="icon" onClick={handleCopyLink}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <Button onClick={handleDownload} className="gradient-primary text-primary-foreground w-full max-w-sm">
                <Download className="h-4 w-4 mr-2" /> Download PNG
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg font-display">Customize</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Color Presets</Label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_PRESETS.map((preset) => (
                    <button key={preset.label} onClick={() => { setFgColor(preset.fg); setBgColor(preset.bg); }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors text-sm ${fgColor === preset.fg && bgColor === preset.bg ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}>
                      <span className="h-4 w-4 rounded-sm border border-border" style={{ backgroundColor: preset.fg }} />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fg-color">Foreground</Label>
                  <div className="flex items-center gap-2">
                    <input type="color" id="fg-color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-9 w-9 rounded border border-border cursor-pointer" />
                    <Input value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="font-mono text-sm" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bg-color">Background</Label>
                  <div className="flex items-center gap-2">
                    <input type="color" id="bg-color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-9 rounded border border-border cursor-pointer" />
                    <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-sm" />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Size: {size}px</Label>
                <input type="range" min={128} max={512} step={32} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-primary" />
                <div className="flex justify-between text-xs text-muted-foreground"><span>128px</span><span>512px</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
