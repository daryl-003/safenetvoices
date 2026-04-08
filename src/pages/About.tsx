import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Target, Eye, Users, Linkedin, ExternalLink } from "lucide-react";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import missionImg from "@/assets/mission-cyber.jpg";
import cyberEduImg from "@/assets/cyber-education.jpg";

export default function About() {
  const [teamMembers, setTeamMembers] = useState<Tables<"team_members">[]>([]);

  useEffect(() => {
    supabase.from("team_members").select("*").order("sort_order").then(({ data }) => {
      setTeamMembers(data || []);
    });
  }, []);

  return (
    <Layout>
      <section className="py-16 md:py-24 bg-grid">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              About <span className="text-primary text-glow">SafeNet Voices</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              A cybersecurity awareness initiative dedicated to educating Ghanaians
              through creative content and community engagement.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <img src={missionImg} alt="Our team working on cybersecurity awareness" className="rounded-xl border border-border" loading="lazy" />
            </motion.div>
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Who We Are</h2>
              <p className="text-muted-foreground mb-4">
                SafeNet Voices is a passionate team committed to making the
                digital world safer for every Ghanaian. We use the power of storytelling —
                through documentaries, talk shows, social media content, and street interviews —
                to educate people about cyber threats.
              </p>
              <p className="text-muted-foreground mb-6">
                Our content covers critical topics including mobile money (MoMo) fraud, internet
                scams, cyberbullying, and general online safety. We believe that awareness is
                the first line of defense against cybercrime.
              </p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: Target, label: "Mission-Driven" },
                  { icon: Eye, label: "Awareness First" },
                  { icon: Users, label: "Community Led" },
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-lg bg-secondary/50 border border-border text-center">
                    <item.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                    <span className="text-xs font-medium text-foreground">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div className="order-2 md:order-1">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-4">What We Do</h2>
              <p className="text-muted-foreground mb-4">
                We produce educational content that reaches thousands of Ghanaians across multiple
                platforms. From in-depth documentaries on MoMo fraud to street interviews capturing
                real experiences, our work is rooted in the everyday realities of Ghanaians.
              </p>
              <ul className="space-y-3">
                {["Documentaries on cyber fraud in Ghana", "Weekly Cyber Talk Show episodes", "Street interviews across major cities", "Social media awareness campaigns", "Cybersecurity workshops"].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4 text-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="order-1 md:order-2">
              <img src={cyberEduImg} alt="Cybersecurity education workshop" className="rounded-xl border border-border" loading="lazy" />
            </motion.div>
          </div>

          {teamMembers.length > 0 && (
            <div>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-center text-foreground mb-4">
                Meet the <span className="text-primary">Team</span>
              </h2>
              <p className="text-muted-foreground text-center max-w-xl mx-auto mb-12">
                Our dedicated team brings diverse skills to the fight against cybercrime in Ghana.
              </p>

              <div className="space-y-6 max-w-4xl mx-auto">
                {teamMembers.map((member, i) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex flex-col md:flex-row gap-6 p-6 rounded-xl bg-card border border-border card-glow"
                  >
                    <div className="flex-shrink-0 mx-auto md:mx-0">
                      {member.image_url ? (
                        <img src={member.image_url} alt={member.name} loading="lazy" width={120} height={120}
                          className="w-28 h-28 md:w-32 md:h-32 rounded-xl object-cover border-2 border-primary/30" />
                      ) : (
                        <div className="w-28 h-28 md:w-32 md:h-32 rounded-xl bg-secondary border-2 border-primary/30 flex items-center justify-center text-2xl font-bold text-primary">
                          {member.name.split(" ").map(n => n[0]).join("")}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                        <h3 className="font-heading text-lg font-semibold text-foreground">{member.name}</h3>
                        <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full w-fit mx-auto md:mx-0">
                          {member.role}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{member.bio}</p>
                      {member.specialties && (
                        <div className="flex flex-wrap gap-2 mb-3 justify-center md:justify-start">
                          {member.specialties.map((s) => (
                            <span key={s} className="text-xs px-2 py-1 rounded-md bg-secondary text-secondary-foreground">{s}</span>
                          ))}
                        </div>
                      )}
                      {member.linkedin && (
                        <a href={member.linkedin} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
                          <Linkedin className="w-4 h-4" /> Connect on LinkedIn <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
