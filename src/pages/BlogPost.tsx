import { useParams, Link } from "react-router-dom";
import { useEffect, useState, forwardRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, User, Tag, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import Layout from "@/components/Layout";
import NewsletterForm from "@/components/NewsletterForm";
import BlogCard from "@/components/BlogCard";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

const VideoEmbed = forwardRef<HTMLDivElement, { url: string }>(function VideoEmbed({ url }, ref) {
  const ytId = extractYouTubeId(url);
  if (ytId) {
    return (
      <div ref={ref} className="rounded-xl overflow-hidden border border-border mb-8 aspect-video">
        <iframe
          src={`https://www.youtube.com/embed/${ytId}`}
          title="Video"
          className="w-full h-full"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    );
  }
  // For other URLs, try iframe embed
  return (
    <div ref={ref} className="rounded-xl overflow-hidden border border-border mb-8 aspect-video">
      <iframe src={url} title="Video" className="w-full h-full" allowFullScreen />
    </div>
  );
});

export default function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState<Tables<"blog_posts"> | null>(null);
  const [related, setRelated] = useState<Tables<"blog_posts">[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase.from("blog_posts").select("*").eq("id", id).single().then(({ data }) => {
      setPost(data);
      setLoading(false);
    });
    supabase.from("blog_posts").select("*").eq("published", true).neq("id", id).limit(3).then(({ data }) => {
      setRelated(data || []);
    });
  }, [id]);

  if (loading) {
    return <Layout><div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading...</div></Layout>;
  }

  if (!post) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="font-heading text-3xl font-bold text-foreground mb-4">Post Not Found</h1>
          <Link to="/blog" className="text-primary hover:underline">← Back to Blog</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="py-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-primary hover:underline mb-6">
              <ArrowLeft className="w-4 h-4" /> Back to Blog
            </Link>

            {post.image_url && (
              <div className="rounded-xl overflow-hidden border border-border mb-8">
                <img src={post.image_url} alt={post.title} className="w-full aspect-video object-cover" />
              </div>
            )}

            {post.video_url && <VideoEmbed url={post.video_url} />}

            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><User className="w-4 h-4" />{post.author}</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(post.created_at).toLocaleDateString()}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-medium">{post.category}</span>
            </div>

            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6">{post.title}</h1>

            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {post.tags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1 text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
                    <Tag className="w-3 h-3" />{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="prose prose-invert prose-sm max-w-none text-muted-foreground [&_h2]:text-foreground [&_h2]:font-heading [&_h2]:font-bold [&_h3]:text-foreground [&_h3]:font-heading [&_strong]:text-foreground [&_li]:marker:text-primary">
              <div>
              <ReactMarkdown
                components={{
                  a: ({ href, children }) => {
                    if (href && extractYouTubeId(href)) {
                      return <VideoEmbed url={href} />;
                    }
                    return (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                        {children} <ExternalLink className="w-3 h-3 inline" />
                      </a>
                    );
                  },
                }}
              >{post.content}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-16 border-t border-border">
          <div className="container mx-auto px-4">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-8 text-center">
              More <span className="text-primary">Content</span>
            </h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {related.map((p, i) => (
                <BlogCard key={p.id} post={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <NewsletterForm />
    </Layout>
  );
}
