import { motion } from "framer-motion";
import { Mail, Phone, MessageCircle, Globe, Instagram, Youtube, Twitter, ExternalLink, Download } from "lucide-react";

// Demo data — in production this comes from the database
const demoProfile = {
  name: "Alex Rivera",
  title: "Content Creator & Photographer",
  bio: "Capturing moments and telling stories through the lens. Based in Barcelona.",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
  theme: {
    bg: "linear-gradient(160deg, hsl(16, 85%, 61%) 0%, hsl(33, 100%, 62%) 50%, hsl(340, 70%, 55%) 100%)",
    buttonBg: "rgba(255,255,255,0.18)",
    buttonText: "#fff",
    buttonBorder: "rgba(255,255,255,0.3)",
  },
  contacts: [
    { type: "email", value: "alex@example.com" },
    { type: "phone", value: "+34600000000" },
    { type: "whatsapp", value: "34600000000" },
  ],
  links: [
    { title: "My Website", url: "#", icon: Globe },
    { title: "Instagram", url: "#", icon: Instagram },
    { title: "YouTube Channel", url: "#", icon: Youtube },
    { title: "Twitter / X", url: "#", icon: Twitter },
  ],
};

const contactIcons: Record<string, typeof Mail> = { email: Mail, phone: Phone, whatsapp: MessageCircle };
const contactHrefs: Record<string, (v: string) => string> = {
  email: (v) => `mailto:${v}`,
  phone: (v) => `tel:${v}`,
  whatsapp: (v) => `https://wa.me/${v}`,
};

export default function PublicLinkPage() {
  const p = demoProfile;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-12 px-4" style={{ background: p.theme.bg }}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md flex flex-col items-center">
        {/* Avatar */}
        <img src={p.avatar} alt={p.name} className="w-24 h-24 rounded-full object-cover border-4 shadow-lg mb-4" style={{ borderColor: "rgba(255,255,255,0.4)" }} />

        {/* Name & Bio */}
        <h1 className="text-2xl font-display font-bold mb-1" style={{ color: p.theme.buttonText }}>{p.name}</h1>
        <p className="text-sm font-medium mb-2 opacity-80" style={{ color: p.theme.buttonText }}>{p.title}</p>
        <p className="text-sm text-center mb-6 max-w-xs opacity-70" style={{ color: p.theme.buttonText }}>{p.bio}</p>

        {/* Contact buttons */}
        <div className="flex gap-3 mb-8">
          {p.contacts.map((c) => {
            const Icon = contactIcons[c.type];
            return (
              <a key={c.type} href={contactHrefs[c.type](c.value)} className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-sm transition-transform hover:scale-110"
                style={{ background: p.theme.buttonBg, border: `1px solid ${p.theme.buttonBorder}` }}>
                <Icon className="w-5 h-5" style={{ color: p.theme.buttonText }} />
              </a>
            );
          })}
        </div>

        {/* Links */}
        <div className="w-full space-y-3">
          {p.links.map((l, i) => (
            <motion.a key={l.title} href={l.url} target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }}
              className="flex items-center gap-3 w-full px-5 py-4 rounded-xl backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-lg"
              style={{ background: p.theme.buttonBg, border: `1px solid ${p.theme.buttonBorder}`, color: p.theme.buttonText }}>
              <l.icon className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1 font-medium text-sm">{l.title}</span>
              <ExternalLink className="w-4 h-4 opacity-50" />
            </motion.a>
          ))}
        </div>

        {/* PDF Download */}
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="mt-6 flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium backdrop-blur-sm transition-all hover:scale-[1.02]"
          style={{ background: p.theme.buttonBg, border: `1px solid ${p.theme.buttonBorder}`, color: p.theme.buttonText }}>
          <Download className="w-4 h-4" />
          Download My Business Card
        </motion.button>

        {/* Powered by */}
        <p className="mt-10 text-xs opacity-40" style={{ color: p.theme.buttonText }}>
          Powered by <a href="/" className="underline">Linkora</a>
        </p>
      </motion.div>
    </div>
  );
}
