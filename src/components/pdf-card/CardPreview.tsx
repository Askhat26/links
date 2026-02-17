import { Mail, Phone, Globe, MapPin } from "lucide-react";

export interface CardTheme {
  label: string;
  primary: string;
  secondary: string;
  text: string;
  bg: string;
}

export interface CardTemplate {
  id: string;
  label: string;
  description: string;
}

export interface CardData {
  name: string;
  title: string;
  email: string;
  phone: string;
  website: string;
  location: string;
  bio: string;
  photoUrl: string | null;
}

interface CardPreviewProps {
  data: CardData;
  theme: CardTheme;
  template: string;
}

export function CardPreview({ data, theme, template }: CardPreviewProps) {
  if (template === "minimal") return <MinimalCard data={data} theme={theme} />;
  if (template === "bold") return <BoldCard data={data} theme={theme} />;
  if (template === "elegant") return <ElegantCard data={data} theme={theme} />;
  return <ClassicCard data={data} theme={theme} />;
}

function ClassicCard({ data, theme }: { data: CardData; theme: CardTheme }) {
  return (
    <div className="w-full max-w-[360px] aspect-[90/55] rounded-xl shadow-lg overflow-hidden border border-border flex flex-col" style={{ backgroundColor: theme.bg }}>
      <div className="px-5 py-3 flex items-center gap-3" style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}>
        {data.photoUrl && <img src={data.photoUrl} alt="" className="h-9 w-9 rounded-full object-cover border-2 border-white/30" />}
        <div className="min-w-0">
          <h3 className="text-base font-bold text-white truncate">{data.name || "Your Name"}</h3>
          <p className="text-xs text-white/80 truncate">{data.title || "Your Title"}</p>
        </div>
      </div>
      <div className="px-5 py-3 space-y-1.5 flex-1" style={{ color: theme.text }}>
        <ContactRows data={data} />
        {data.bio && <p className="text-[10px] pt-1 opacity-60 line-clamp-2">{data.bio}</p>}
      </div>
      <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})` }} />
    </div>
  );
}

function MinimalCard({ data, theme }: { data: CardData; theme: CardTheme }) {
  return (
    <div className="w-full max-w-[360px] aspect-[90/55] rounded-xl shadow-lg overflow-hidden border border-border flex flex-col p-5" style={{ backgroundColor: theme.bg, color: theme.text }}>
      <div className="flex items-center gap-3 mb-3">
        {data.photoUrl && <img src={data.photoUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />}
        <div className="min-w-0">
          <h3 className="text-sm font-bold truncate">{data.name || "Your Name"}</h3>
          <p className="text-[10px] opacity-60 truncate">{data.title || "Your Title"}</p>
        </div>
      </div>
      <div className="flex-1 space-y-1">
        <ContactRows data={data} />
      </div>
      <div className="h-0.5 rounded-full mt-2" style={{ backgroundColor: theme.primary, opacity: 0.3 }} />
    </div>
  );
}

function BoldCard({ data, theme }: { data: CardData; theme: CardTheme }) {
  return (
    <div className="w-full max-w-[360px] aspect-[90/55] rounded-xl shadow-lg overflow-hidden border border-border flex" style={{ backgroundColor: theme.bg }}>
      <div className="w-2/5 flex flex-col items-center justify-center gap-2 p-3" style={{ background: `linear-gradient(180deg, ${theme.primary}, ${theme.secondary})` }}>
        {data.photoUrl ? (
          <img src={data.photoUrl} alt="" className="h-14 w-14 rounded-full object-cover border-2 border-white/40" />
        ) : (
          <div className="h-14 w-14 rounded-full bg-white/20 flex items-center justify-center text-white text-lg font-bold">
            {(data.name || "?")[0]}
          </div>
        )}
        <h3 className="text-xs font-bold text-white text-center truncate w-full">{data.name || "Your Name"}</h3>
        <p className="text-[9px] text-white/70 text-center truncate w-full">{data.title || "Your Title"}</p>
      </div>
      <div className="flex-1 p-4 space-y-1.5 flex flex-col justify-center" style={{ color: theme.text }}>
        <ContactRows data={data} />
        {data.bio && <p className="text-[9px] pt-1 opacity-50 line-clamp-2">{data.bio}</p>}
      </div>
    </div>
  );
}

function ElegantCard({ data, theme }: { data: CardData; theme: CardTheme }) {
  return (
    <div className="w-full max-w-[360px] aspect-[90/55] rounded-xl shadow-lg overflow-hidden border border-border flex flex-col" style={{ backgroundColor: theme.bg, color: theme.text }}>
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <h3 className="text-base font-bold tracking-tight truncate">{data.name || "Your Name"}</h3>
            <p className="text-[10px] opacity-50 truncate uppercase tracking-widest mt-0.5">{data.title || "Your Title"}</p>
          </div>
          {data.photoUrl && <img src={data.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover ml-3" style={{ boxShadow: `0 0 0 2px ${theme.primary}` }} />}
        </div>
        <div className="space-y-1 mt-auto">
          <ContactRows data={data} />
        </div>
      </div>
      <div className="h-1" style={{ background: `linear-gradient(90deg, ${theme.primary}, transparent, ${theme.secondary})` }} />
    </div>
  );
}

function ContactRows({ data }: { data: CardData }) {
  return (
    <>
      {data.email && <div className="flex items-center gap-2 text-xs"><Mail className="h-3 w-3 shrink-0 opacity-60" /><span className="truncate">{data.email}</span></div>}
      {data.phone && <div className="flex items-center gap-2 text-xs"><Phone className="h-3 w-3 shrink-0 opacity-60" /><span className="truncate">{data.phone}</span></div>}
      {data.website && <div className="flex items-center gap-2 text-xs"><Globe className="h-3 w-3 shrink-0 opacity-60" /><span className="truncate">{data.website}</span></div>}
      {data.location && <div className="flex items-center gap-2 text-xs"><MapPin className="h-3 w-3 shrink-0 opacity-60" /><span className="truncate">{data.location}</span></div>}
    </>
  );
}
