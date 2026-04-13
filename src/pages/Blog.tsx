import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Clock, TrendingUp } from "lucide-react";
import Layout from "@/components/Layout";
import BlogCard from "@/components/BlogCard";
import NewsletterForm from "@/components/NewsletterForm";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

const categories = ["all", "news", "blog", "video", "documentary"];
const POSTS_PER_PAGE = 6;

export default function Blog() {
  const [posts, setPosts] = useState<Tables<"blog_posts">[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"latest" | "oldest">("latest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("blog_posts").select("*").eq("published", true).then(({ data }) => {
      setPosts(data || []);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const results = posts.filter((post) => {
      const q = search.toLowerCase();
      const matchesSearch =
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q));
      const matchesCategory = activeCategory === "all" || post.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
    results.sort((a, b) =>
      sortBy === "latest"
        ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        : new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    return results;
  }, [search, activeCategory, sortBy, posts]);

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);

  const handleSearch = (val: string) => { setSearch(val); setPage(1); };
  const handleCategory = (cat: string) => { setActiveCategory(cat); setPage(1); };

  const featuredPost = activeCategory === "all" && !search && page === 1 && posts.length > 0
    ? [...posts].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
    : null;

  if (loading) {
    return (
      <Layout>
        <div className="py-20 text-center text-muted-foreground">Loading posts...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="py-16 md:py-20 bg-grid">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              News & <span className="text-primary text-glow">Blog</span>
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Stay updated with the latest cybersecurity news, real stories, documentaries, and awareness content from Ghana.
            </p>
          </motion.div>

          {featuredPost && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 max-w-4xl mx-auto">
              <Link to={`/blog/${featuredPost.id}`} className="group block rounded-xl overflow-hidden bg-card border border-border card-glow transition-all hover:-translate-y-1">
                <div className="grid md:grid-cols-2">
                  <div className="aspect-video md:aspect-auto overflow-hidden">
                    {featuredPost.image_url ? (
                      <img src={featuredPost.image_url} alt={featuredPost.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground">No image</div>
                    )}
                  </div>
                  <div className="p-6 md:p-8 flex flex-col justify-center">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/20 text-primary w-fit mb-3">⭐ Featured</span>
                    <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-3">{featuredPost.title}</h2>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{featuredPost.excerpt}</p>
                    <span className="text-xs text-muted-foreground">{featuredPost.author} · {new Date(featuredPost.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          )}

          <div className="max-w-2xl mx-auto mb-10 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search articles, topics, tags, authors..." value={search} onChange={(e) => handleSearch(e.target.value)} className="pl-10 bg-secondary border-border" />
            </div>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex gap-2 flex-wrap">
                {categories.map((cat) => (
                  <button key={cat} onClick={() => handleCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${activeCategory === cat ? "gradient-cyber text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                <button onClick={() => setSortBy(sortBy === "latest" ? "oldest" : "latest")} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                  {sortBy === "latest" ? <Clock className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                  {sortBy === "latest" ? "Latest first" : "Oldest first"}
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground text-center mb-6">Showing {paginated.length} of {filtered.length} posts</p>

          {paginated.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginated.map((post, i) => (
                <BlogCard key={post.id} post={post} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No posts found matching your search.</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors">Previous</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${page === p ? "gradient-cyber text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>{p}</button>
              ))}
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors">Next</button>
            </div>
          )}
        </div>
      </section>
      <NewsletterForm />
    </Layout>
  );
}
