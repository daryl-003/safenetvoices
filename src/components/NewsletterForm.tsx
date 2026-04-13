import { useState, forwardRef } from "react";
import { Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const NewsletterForm = forwardRef<HTMLElement, object>(function NewsletterForm(_props, ref) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: email.trim() });
    if (error) {
      if (error.code === "23505") {
        toast({ title: "Already subscribed!", description: "This email is already on our list." });
      } else {
        toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
      }
    } else {
      toast({ title: "Subscribed! 🎉", description: "You'll receive our latest cybersecurity news and updates." });
    }
    setEmail("");
    setLoading(false);
  };

  return (
    <section ref={ref} className="py-16 bg-card border-y border-border">
      <div className="container mx-auto px-4 text-center max-w-xl">
        <Mail className="w-10 h-10 text-primary mx-auto mb-4" />
        <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Stay Cyber Safe</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Subscribe to our newsletter for the latest cybersecurity tips, news, and awareness content from Ghana.
        </p>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 bg-secondary border-border"
          />
          <Button type="submit" disabled={loading} className="gradient-cyber font-semibold">
            <Send className="w-4 h-4 mr-2" />
            {loading ? "Subscribing..." : "Subscribe"}
          </Button>
        </form>
      </div>
    </section>
  );
});

export default NewsletterForm;
