import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Film, Mic, Users, ChevronRight, PlayCircle, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import BlogCard from "@/components/BlogCard";
import NewsletterForm from "@/components/NewsletterForm";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import heroCyber from "@/assets/hero-cyber.jpg";

const features = [
  { icon: Film, title: "Documentaries", desc: "Compelling films exposing cyber threats in Ghana" },
  { icon: Mic, title: "Talk Shows", desc: "Real scam experiences and expert discussions" },
  { icon: Users, title: "Street Interviews", desc: "Capturing real stories from everyday Ghanaians" },
  { icon: Shield, title: "Education", desc: "Teaching digital safety and fraud prevention" },
];

export default function Index() {
  const [latestPosts, setLatestPosts] = useState<Tables<"blog_posts">[]>([]);

  useEffect(() => {
    supabase.from("blog_posts").select("*").eq("published", true).order("created_at", { ascending: false }).limit(3).then(({ data }) => {
      setLatestPosts(data || []);
    });
  }, []);

  return (
    <Layout>
      <section className="relative overflow-hidden bg-grid">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-background" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6">
                <Shield className="w-3.5 h-3.5" /> Cybersecurity Awareness Initiative
              </span>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
                Protecting Ghana's{" "}
                <span className="text-primary text-glow">Digital Future</span>
              </h1>
              <p className="text-muted-foreground text-lg mb-8 max-w-lg">
                SafeNet Voices educates Ghanaians about cybersecurity through documentaries, talk shows,
                social media content, and street interviews. Stay informed. Stay safe.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/mission">
                  <Button size="lg" className="gradient-cyber font-semibold">
                    Our Mission <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link to="/blog">
                  <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-secondary">
                    <PlayCircle className="w-4 h-4 mr-2" /> Watch Content
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative">
              <div className="rounded-xl overflow-hidden border border-border card-glow">
                <img src={heroCyber} alt="Cybersecurity awareness in Ghana" width={1920} height={1080} className="w-full" />
              </div>
              <div className="absolute -bottom-4 -left-4 w-24 h-24 rounded-xl gradient-cyber opacity-20 blur-2xl" />
              <div className="absolute -top-4 -right-4 w-32 h-32 rounded-xl gradient-gold opacity-15 blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-center text-foreground mb-10">
            How We <span className="text-primary">Deliver</span> Awareness
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-5 rounded-lg bg-secondary/50 border border-border text-center hover:border-primary/30 transition-colors">
                <f.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-heading font-semibold text-sm text-foreground mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {latestPosts.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-primary" />
                Trending <span className="text-primary">Now</span>
              </h2>
              <Link to="/blog" className="text-sm text-primary hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestPosts.map((post, i) => (
                <BlogCard key={post.id} post={post} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <NewsletterForm />
    </Layout>
  );
}
