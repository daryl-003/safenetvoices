import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, User, ArrowRight, PlayCircle } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

interface BlogCardProps {
  post: Tables<"blog_posts">;
  index: number;
}

const BlogCard = forwardRef<HTMLDivElement, BlogCardProps>(function BlogCard({ post, index }, ref) {
  const categoryColors: Record<string, string> = {
    news: "bg-accent/20 text-accent",
    blog: "bg-primary/20 text-primary",
    video: "bg-destructive/20 text-destructive",
    documentary: "bg-ring/20 text-ring",
  };
  const isVideo = post.category === "video" || post.category === "documentary";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Link
        to={`/blog/${post.id}`}
        className="group block rounded-lg overflow-hidden bg-card border border-border card-glow transition-all duration-300 hover:-translate-y-1"
      >
        <div className="relative aspect-video overflow-hidden">
          {post.image_url ? (
            <img src={post.image_url} alt={post.title} loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground text-sm">No image</div>
          )}
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/30">
              <PlayCircle className="w-12 h-12 text-primary drop-shadow-lg" />
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[post.category] || "bg-primary/20 text-primary"}`}>
              {post.category.charAt(0).toUpperCase() + post.category.slice(1)}
            </span>
            {(post.tags || []).slice(0, 2).map((tag) => (
              <span key={tag} className="text-xs text-muted-foreground">#{tag.replace(/\s/g, "")}</span>
            ))}
          </div>
          <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
            {post.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><User className="w-3 h-3" />{post.author}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(post.created_at).toLocaleDateString()}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
});

export default BlogCard;