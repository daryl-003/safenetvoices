import { motion } from "framer-motion";
import { ShieldAlert, Smartphone, MessageSquareWarning, BookOpen } from "lucide-react";
import Layout from "@/components/Layout";
import momoFraud from "@/assets/momo-fraud.jpg";
import cyberbullying from "@/assets/cyberbullying.jpg";
import internetFraud from "@/assets/internet-fraud.jpg";

const topics = [
  {
    icon: MessageSquareWarning,
    title: "Cyberbullying",
    image: cyberbullying,
    description: "Cyberbullying is a growing menace among Ghana's youth. With increasing smartphone adoption, harassment has moved from the playground to the digital world. We educate students about recognizing, preventing, and reporting online bullying.",
    tips: [
      "Don't respond to online bullies — save evidence instead",
      "Report harassment to platform administrators",
      "Talk to a trusted adult if you're being bullied online",
      "Be kind online — think before you post or comment",
      "Support friends who are victims of cyberbullying",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Internet Fraud",
    image: internetFraud,
    description: "Internet fraud, known locally as 'sakawa,' costs Ghanaians millions of cedis annually. From phishing emails to fake job offers, scammers use sophisticated techniques to steal money and personal information.",
    tips: [
      "Never click on suspicious links in emails or messages",
      "Verify job offers and business opportunities independently",
      "Don't share personal information with strangers online",
      "Use strong, unique passwords for all accounts",
      "Report scam attempts to the Cyber Crime Unit",
    ],
  },
  {
    icon: Smartphone,
    title: "MoMo Fraud",
    image: momoFraud,
    description: "Mobile Money (MoMo) fraud is one of the most prevalent cyber crimes in Ghana. Scammers target MoMo users through fake calls, fraudulent reversal requests, and prize scams, stealing hard-earned money from everyday Ghanaians.",
    tips: [
      "Never share your MoMo PIN with anyone",
      "Don't confirm transactions you didn't initiate",
      "Be suspicious of calls about prizes or reversals",
      "Verify the identity of anyone requesting MoMo transfers",
      "Contact your telecom provider immediately if scammed",
    ],
  },
];

export default function Mission() {
  return (
    <Layout>
      <section className="py-16 md:py-24 bg-grid">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <BookOpen className="w-10 h-10 text-accent mx-auto mb-4" />
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              Our <span className="text-accent text-glow-gold">Mission</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Educating Ghanaians about cybersecurity threats and empowering them with knowledge
              to protect themselves in the digital age.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 space-y-20">
          {topics.map((topic, i) => (
            <motion.div
              key={topic.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="grid md:grid-cols-2 gap-10 items-center"
            >
              <div className={i % 2 === 1 ? "md:order-2" : ""}>
                <div className="rounded-xl overflow-hidden border border-border card-glow">
                  <img src={topic.image} alt={topic.title} loading="lazy" className="w-full aspect-video object-cover" />
                </div>
              </div>
              <div className={i % 2 === 1 ? "md:order-1" : ""}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg gradient-cyber">
                    <topic.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-foreground">{topic.title}</h2>
                </div>
                <p className="text-muted-foreground mb-6">{topic.description}</p>
                <div>
                  <h4 className="font-heading font-semibold text-sm text-foreground mb-3">How to Protect Yourself:</h4>
                  <ul className="space-y-2">
                    {topic.tips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
