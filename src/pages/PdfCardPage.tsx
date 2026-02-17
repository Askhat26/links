import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Camera } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { CardPreview, type CardTheme, type CardData } from "@/components/pdf-card/CardPreview";
import { usePdfCard, useUpdatePdfCard, useUploadCardPhoto } from "@/hooks/use-api-hooks";

const THEME_PRESETS: CardTheme[] = [
  { label: "Coral", primary: "#e8713a", secondary: "#f59e42", text: "#1e293b", bg: "#ffffff" },
  { label: "Ocean", primary: "#0ea5e9", secondary: "#38bdf8", text: "#0f172a", bg: "#ffffff" },
  { label: "Forest", primary: "#16a34a", secondary: "#4ade80", text: "#14532d", bg: "#ffffff" },
  { label: "Midnight", primary: "#e8713a", secondary: "#f59e42", text: "#f1f5f9", bg: "#1e293b" },
  { label: "Rose", primary: "#e11d48", secondary: "#fb7185", text: "#1e293b", bg: "#fff1f2" },
  { label: "Violet", primary: "#7c3aed", secondary: "#a78bfa", text: "#1e1b4b", bg: "#f5f3ff" },
];

const TEMPLATES = [
  { id: "classic", label: "Classic", description: "Top header accent with details below" },
  { id: "minimal", label: "Minimal", description: "Clean, flat layout with subtle accent" },
  { id: "bold", label: "Bold", description: "Side panel with photo and two-column layout" },
  { id: "elegant", label: "Elegant", description: "Refined typography with bottom accent" },
];

export default function PdfCardPage() {
  const { data: savedCard, isLoading } = usePdfCard();
  const updatePdfCard = useUpdatePdfCard();
  const uploadPhoto = useUploadCardPhoto();

  const [data, setData] = useState<CardData>({
    name: "", title: "", email: "", phone: "", website: "", location: "", bio: "", photoUrl: null,
  });
  const [theme, setTheme] = useState(THEME_PRESETS[0]);
  const [template, setTemplate] = useState("classic");
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (savedCard) {
      setData({
        name: savedCard.name, title: savedCard.title, email: savedCard.email,
        phone: savedCard.phone, website: savedCard.website, location: savedCard.location,
        bio: savedCard.bio, photoUrl: savedCard.photo_url,
      });
      setTemplate(savedCard.template);
      const found = THEME_PRESETS.find(t => t.label === savedCard.theme_label);
      if (found) setTheme(found);
    }
  }, [savedCard]);

  const updateData = (key: keyof CardData, value: string) => setData((d) => ({ ...d, [key]: value }));

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Photo must be under 2 MB"); return; }
    try {
      const res = await uploadPhoto.mutateAsync(file);
      setData((d) => ({ ...d, photoUrl: res.photo_url }));
      toast.success("Photo added to card");
    } catch { toast.error("Failed to upload photo"); }
  };

  const handleSave = async () => {
    try {
      await updatePdfCard.mutateAsync({
        template, theme_label: theme.label,
        name: data.name, title: data.title, email: data.email,
        phone: data.phone, website: data.website, location: data.location,
        bio: data.bio, photo_url: data.photoUrl,
      });
      toast.success("Card settings saved");
    } catch { toast.error("Failed to save card settings"); }
  };

  const handleDownloadPdf = async () => {
    // Save before download
    await handleSave();
    
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [90, 55] });
    doc.setFillColor(theme.bg);
    doc.rect(0, 0, 90, 55, "F");

    const drawPhoto = async (x: number, y: number, r: number) => {
      if (!data.photoUrl) return;
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = data.photoUrl!; });
        doc.addImage(img, "PNG", x, y, r, r);
      } catch { /* skip */ }
    };

    if (template === "bold") {
      doc.setFillColor(theme.primary); doc.rect(0, 0, 36, 55, "F");
      await drawPhoto(10, 6, 16);
      doc.setTextColor("#ffffff"); doc.setFontSize(7); doc.setFont("helvetica", "bold");
      doc.text(data.name, 18, 28, { align: "center" });
      doc.setFontSize(5); doc.setFont("helvetica", "normal");
      doc.text(data.title, 18, 32, { align: "center" });
      doc.setTextColor(theme.text); doc.setFontSize(6);
      let y = 12;
      [data.email, data.phone, data.website, data.location].filter(Boolean).forEach((v) => { doc.text(v, 40, y); y += 5; });
      if (data.bio) { doc.setFontSize(5); doc.setTextColor(theme.text === "#f1f5f9" ? "#94a3b8" : "#64748b"); doc.text(doc.splitTextToSize(data.bio, 44), 40, y + 2); }
    } else if (template === "minimal") {
      await drawPhoto(5, 4, 10);
      doc.setTextColor(theme.text); doc.setFontSize(9); doc.setFont("helvetica", "bold");
      doc.text(data.name, data.photoUrl ? 17 : 5, 9);
      doc.setFontSize(5); doc.setFont("helvetica", "normal");
      doc.text(data.title, data.photoUrl ? 17 : 5, 13);
      doc.setFontSize(6); let y = 20;
      [data.email, data.phone, data.website, data.location].filter(Boolean).forEach((v) => { doc.text(v, 5, y); y += 5; });
      doc.setFillColor(theme.primary); doc.rect(5, 50, 80, 0.5, "F");
    } else if (template === "elegant") {
      doc.setTextColor(theme.text); doc.setFontSize(11); doc.setFont("helvetica", "bold");
      doc.text(data.name, 5, 10);
      doc.setFontSize(5); doc.setFont("helvetica", "normal");
      doc.text(data.title.toUpperCase(), 5, 14);
      await drawPhoto(72, 3, 14);
      doc.setFontSize(6); let y = 35;
      [data.email, data.phone, data.website, data.location].filter(Boolean).forEach((v) => { doc.text(v, 5, y); y += 5; });
      doc.setFillColor(theme.primary); doc.rect(0, 53.5, 45, 1.5, "F");
      doc.setFillColor(theme.secondary); doc.rect(45, 53.5, 45, 1.5, "F");
    } else {
      doc.setFillColor(theme.primary); doc.rect(0, 0, 90, 14, "F");
      await drawPhoto(74, 2, 10);
      doc.setTextColor("#ffffff"); doc.setFontSize(11); doc.setFont("helvetica", "bold");
      doc.text(data.name, 5, 9);
      doc.setFontSize(6); doc.setFont("helvetica", "normal");
      doc.text(data.title, 5, 12.5);
      doc.setTextColor(theme.text); doc.setFontSize(6); let y = 20;
      [data.email, data.phone, data.website, data.location].filter(Boolean).forEach((v) => { doc.text(v, 10, y); y += 5; });
      if (data.bio) { doc.setFontSize(5); doc.setTextColor(theme.text === "#f1f5f9" ? "#94a3b8" : "#64748b"); doc.text(doc.splitTextToSize(data.bio, 80), 5, y + 2); }
      doc.setFillColor(theme.secondary); doc.rect(0, 53, 90, 2, "F");
    }

    doc.save("business-card.pdf");
    toast.success("Business card downloaded as PDF");
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-[500px] w-full rounded-lg" /></div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">PDF Card</h2>
          <p className="text-muted-foreground mt-1">Create and download a digital business card as a PDF.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-lg font-display">Preview</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
              <CardPreview data={data} theme={theme} template={template} />
              <div className="flex gap-2 w-full max-w-[360px]">
                <Button onClick={handleSave} variant="outline" className="flex-1" disabled={updatePdfCard.isPending}>
                  Save Card
                </Button>
                <Button onClick={handleDownloadPdf} className="flex-1 gradient-primary text-primary-foreground">
                  <Download className="h-4 w-4 mr-2" /> Download PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg font-display">Card Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Template</Label>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES.map((t) => (
                    <button key={t.id} onClick={() => setTemplate(t.id)}
                      className={`text-left px-3 py-2 rounded-lg border transition-colors text-sm ${template === t.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}>
                      <span className="font-medium text-foreground">{t.label}</span>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{t.description}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Theme</Label>
                <div className="flex gap-2 flex-wrap">
                  {THEME_PRESETS.map((preset) => (
                    <button key={preset.label} onClick={() => setTheme(preset)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors text-sm ${theme.label === preset.label ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}>
                      <span className="h-4 w-4 rounded-full border border-border" style={{ background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})` }} />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Profile Photo</Label>
                <div className="flex items-center gap-3">
                  {data.photoUrl ? (
                    <img src={data.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover border border-border" />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center"><Camera className="h-5 w-5 text-muted-foreground" /></div>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => photoInputRef.current?.click()}>{data.photoUrl ? "Change" : "Upload"}</Button>
                    {data.photoUrl && <Button variant="ghost" size="sm" onClick={() => setData((d) => ({ ...d, photoUrl: null }))}>Remove</Button>}
                  </div>
                  <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="card-name">Full Name</Label><Input id="card-name" value={data.name} onChange={(e) => updateData("name", e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="card-title">Title / Role</Label><Input id="card-title" value={data.title} onChange={(e) => updateData("title", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="card-email">Email</Label><Input id="card-email" type="email" value={data.email} onChange={(e) => updateData("email", e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="card-phone">Phone</Label><Input id="card-phone" value={data.phone} onChange={(e) => updateData("phone", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="card-website">Website</Label><Input id="card-website" value={data.website} onChange={(e) => updateData("website", e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="card-location">Location</Label><Input id="card-location" value={data.location} onChange={(e) => updateData("location", e.target.value)} /></div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="card-bio">Bio</Label>
                <Textarea id="card-bio" value={data.bio} onChange={(e) => updateData("bio", e.target.value)} rows={3} placeholder="A short bio about yourself..." />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
