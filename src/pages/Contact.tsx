import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Send, Youtube, Linkedin, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 3.76.92V6.19a4.84 4.84 0 0 1-3.76.5z"/>
  </svg>
);

const socials = [
  { icon: Youtube, label: "YouTube", url: "http://www.youtube.com/@TalksandTrendsMedia", custom: false },
  { icon: TikTokIcon, label: "TikTok", url: "https://www.tiktok.com/@talkstrends.media?_r=1&_t=ZS-95EIfvQ209", custom: true },
  { icon: Linkedin, label: "LinkedIn", url: "http://linkedin.com/company/daryl-tech-educational-network", custom: false },
  { icon: Instagram, label: "Instagram", url: "https://instagram.com/@daryltech_official", custom: false },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast({ title: "Missing fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("contact_messages").insert({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim() || null,
      message: form.message.trim(),
    });
    if (error) {
      toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
    } else {
      toast({ title: "Message sent! ✉️", description: "Thank you for reaching out. We'll get back to you soon." });
      setForm({ name: "", email: "", subject: "", message: "" });
    }
    setLoading(false);
  };

  return (
    <Layout>
      <section className="py-16 md:py-24 bg-grid">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              Get in <span className="text-primary text-glow">Touch</span>
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Have questions about cybersecurity or want to collaborate? Reach out to us.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-secondary border-border" />
                <Input type="email" placeholder="Your Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-secondary border-border" />
              </div>
              <Input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="bg-secondary border-border" />
              <Textarea placeholder="Your Message *" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="bg-secondary border-border min-h-[140px]" />
              <Button type="submit" disabled={loading} className="w-full gradient-cyber font-semibold">
                <Send className="w-4 h-4 mr-2" />
                {loading ? "Sending..." : "Send Message"}
              </Button>
            </motion.form>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div>
                <h3 className="font-heading font-semibold text-foreground mb-3">Contact Info</h3>
                <div className="space-y-3">
                  <p className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4 text-primary" /> daryltecheducationalnetwork@gmail.com
                  </p>
                  <p className="flex items-center gap-3 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" /> Accra, Ghana
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-heading font-semibold text-foreground mb-3">Follow Us</h3>
                <div className="grid grid-cols-2 gap-3">
                  {socials.map((s) => (
                    <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg bg-secondary border border-border text-muted-foreground hover:text-primary transition-colors">
                      {s.custom ? <TikTokIcon /> : (() => { const Icon = s.icon as React.ComponentType<{className?: string}>; return <Icon className="w-5 h-5" />; })()}
                      <span className="text-sm font-medium">{s.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
