import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LogOut, Plus, Trash2, Edit, Users, FileText, Mail, Eye, EyeOff,
  Upload, X, BarChart3, TrendingUp, Newspaper, Bell, Activity,
  Calendar, Search, MoreVertical, ChevronRight
} from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

type Tab = "dashboard" | "posts" | "team" | "messages" | "subscribers";

const tabConfig: { key: Tab; label: string; icon: typeof FileText }[] = [
  { key: "dashboard", label: "Dashboard", icon: BarChart3 },
  { key: "posts", label: "Blog Posts", icon: FileText },
  { key: "team", label: "Team", icon: Users },
  { key: "messages", label: "Messages", icon: Mail },
  { key: "subscribers", label: "Subscribers", icon: Bell },
];

export default function Admin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [posts, setPosts] = useState<Tables<"blog_posts">[]>([]);
  const [editingPost, setEditingPost] = useState<Partial<Tables<"blog_posts">> | null>(null);
  const [postImageFile, setPostImageFile] = useState<File | null>(null);
  const [postVideoFile, setPostVideoFile] = useState<File | null>(null);

  const [team, setTeam] = useState<Tables<"team_members">[]>([]);
  const [editingMember, setEditingMember] = useState<Partial<Tables<"team_members">> | null>(null);
  const [memberImageFile, setMemberImageFile] = useState<File | null>(null);

  const [messages, setMessages] = useState<Tables<"contact_messages">[]>([]);
  const [subscribers, setSubscribers] = useState<Tables<"newsletter_subscribers">[]>([]);

  useEffect(() => { checkAuth(); }, []);

  // Realtime subscriptions
  useEffect(() => {
    if (!isAdmin) return;
    const channels = [
      supabase.channel("posts-changes").on("postgres_changes", { event: "*", schema: "public", table: "blog_posts" }, () => loadData()).subscribe(),
      supabase.channel("team-changes").on("postgres_changes", { event: "*", schema: "public", table: "team_members" }, () => loadData()).subscribe(),
      supabase.channel("messages-changes").on("postgres_changes", { event: "*", schema: "public", table: "contact_messages" }, () => loadData()).subscribe(),
      supabase.channel("subs-changes").on("postgres_changes", { event: "*", schema: "public", table: "newsletter_subscribers" }, () => loadData()).subscribe(),
    ];
    return () => { channels.forEach(c => supabase.removeChannel(c)); };
  }, [isAdmin]);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/admin/login"); return; }
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (!roles?.some(r => r.role === "admin")) { navigate("/admin/login"); return; }
    setIsAdmin(true);
    setLoading(false);
    loadData();
  };

  const loadData = async () => {
    const [postsRes, teamRes, msgsRes, subsRes] = await Promise.all([
      supabase.from("blog_posts").select("*").order("created_at", { ascending: false }),
      supabase.from("team_members").select("*").order("sort_order"),
      supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
      supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
    ]);
    setPosts(postsRes.data || []);
    setTeam(teamRes.data || []);
    setMessages(msgsRes.data || []);
    setSubscribers(subsRes.data || []);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const uploadFile = async (file: File, folder: string): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const path = `${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) { toast({ title: "Upload failed", description: error.message, variant: "destructive" }); return null; }
    const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(path);
    return publicUrl;
  };

  const savePost = async () => {
    if (!editingPost) return;
    let imageUrl = editingPost.image_url || null;
    let videoUrl = editingPost.video_url || null;
    if (postImageFile) { const url = await uploadFile(postImageFile, "post-images"); if (url) imageUrl = url; }
    if (postVideoFile) { const url = await uploadFile(postVideoFile, "post-videos"); if (url) videoUrl = url; }
    const postData = {
      title: editingPost.title || "", excerpt: editingPost.excerpt || "", content: editingPost.content || "",
      category: editingPost.category || "blog", author: editingPost.author || "SafeNet Voices Team",
      tags: editingPost.tags || [], image_url: imageUrl, video_url: videoUrl, published: editingPost.published ?? true,
    };
    if (editingPost.id) {
      await supabase.from("blog_posts").update(postData).eq("id", editingPost.id);
      toast({ title: "Post updated!" });
    } else {
      await supabase.from("blog_posts").insert(postData);
      toast({ title: "Post created!" });
    }
    setEditingPost(null); setPostImageFile(null); setPostVideoFile(null);
  };

  const deletePost = async (id: string) => { await supabase.from("blog_posts").delete().eq("id", id); toast({ title: "Post deleted" }); };
  const togglePublish = async (post: Tables<"blog_posts">) => { await supabase.from("blog_posts").update({ published: !post.published }).eq("id", post.id); };

  const saveMember = async () => {
    if (!editingMember) return;
    let imageUrl = editingMember.image_url || null;
    if (memberImageFile) { const url = await uploadFile(memberImageFile, "team-images"); if (url) imageUrl = url; }
    const memberData = {
      name: editingMember.name || "", role: editingMember.role || "", bio: editingMember.bio || "",
      linkedin: editingMember.linkedin || null, specialties: editingMember.specialties || [],
      image_url: imageUrl, sort_order: editingMember.sort_order || 0,
    };
    if (editingMember.id) {
      await supabase.from("team_members").update(memberData).eq("id", editingMember.id);
      toast({ title: "Member updated!" });
    } else {
      await supabase.from("team_members").insert(memberData);
      toast({ title: "Member added!" });
    }
    setEditingMember(null); setMemberImageFile(null);
  };

  const deleteMember = async (id: string) => { await supabase.from("team_members").delete().eq("id", id); toast({ title: "Member removed" }); };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground text-sm">Loading dashboard...</p>
      </div>
    </div>
  );
  if (!isAdmin) return null;

  const publishedPosts = posts.filter(p => p.published).length;
  const draftPosts = posts.filter(p => !p.published).length;
  const recentMessages = messages.filter(m => {
    const d = new Date(m.created_at);
    const now = new Date();
    return now.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000;
  }).length;

  const statsCards = [
    { title: "Total Posts", value: posts.length, sub: `${publishedPosts} published`, icon: FileText, color: "text-primary" },
    { title: "Team Members", value: team.length, sub: "Active members", icon: Users, color: "text-accent" },
    { title: "Messages", value: messages.length, sub: `${recentMessages} this week`, icon: Mail, color: "text-emerald-400" },
    { title: "Subscribers", value: subscribers.length, sub: "Newsletter signups", icon: TrendingUp, color: "text-violet-400" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col sticky top-0 h-screen">
        <div className="p-5 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-cyber flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-foreground">SafeNet <span className="text-primary">Admin</span></span>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {tabConfig.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === t.key
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}>
              <t.icon className="w-4 h-4" />
              {t.label}
              {t.key === "messages" && recentMessages > 0 && (
                <span className="ml-auto text-[10px] bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center">
                  {recentMessages}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-lg">
          <div className="flex items-center justify-between h-14 px-6">
            <div className="flex items-center gap-4">
              {/* Mobile tab selector */}
              <select value={tab} onChange={e => setTab(e.target.value as Tab)}
                className="md:hidden rounded-md bg-secondary border border-border px-2 py-1 text-sm text-foreground">
                {tabConfig.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
              <h1 className="font-heading font-semibold text-foreground hidden md:block">
                {tabConfig.find(t => t.key === tab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {(tab === "posts" || tab === "messages" || tab === "subscribers") && (
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="pl-9 w-48 h-8 bg-secondary border-border text-sm" />
                </div>
              )}
              <Link to="/">
                <Button variant="outline" size="sm" className="text-xs">
                  <Eye className="w-3 h-3 mr-1" /> View Site
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">
          {/* === DASHBOARD === */}
          {tab === "dashboard" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((s, i) => (
                  <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                    <Card className="bg-card border-border hover:border-primary/20 transition-colors cursor-pointer" onClick={() => setTab(s.title.includes("Post") ? "posts" : s.title.includes("Team") ? "team" : s.title.includes("Message") ? "messages" : "subscribers")}>
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className={`w-10 h-10 rounded-lg bg-secondary flex items-center justify-center ${s.color}`}>
                            <s.icon className="w-5 h-5" />
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className="text-2xl font-bold text-foreground">{s.value}</p>
                        <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Recent activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-card border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-primary" /> Recent Posts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {posts.slice(0, 5).map(post => (
                      <div key={post.id} className="flex items-center gap-3 group cursor-pointer" onClick={() => { setTab("posts"); setEditingPost(post); }}>
                        {post.image_url ? (
                          <img src={post.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">{post.title}</p>
                          <p className="text-xs text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${post.published ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                          {post.published ? "Live" : "Draft"}
                        </span>
                      </div>
                    ))}
                    {posts.length === 0 && <p className="text-sm text-muted-foreground">No posts yet</p>}
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Mail className="w-4 h-4 text-emerald-400" /> Recent Messages
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {messages.slice(0, 5).map(msg => (
                      <div key={msg.id} className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                          {msg.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{msg.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{msg.message}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                          {new Date(msg.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                    {messages.length === 0 && <p className="text-sm text-muted-foreground">No messages yet</p>}
                  </CardContent>
                </Card>
              </div>

              {/* Quick stats bar */}
              <Card className="bg-card border-border">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Activity className="w-4 h-4 text-primary" /> Content Overview
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 rounded-lg bg-secondary">
                      <p className="text-lg font-bold text-primary">{publishedPosts}</p>
                      <p className="text-[10px] text-muted-foreground">Published</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-secondary">
                      <p className="text-lg font-bold text-accent">{draftPosts}</p>
                      <p className="text-[10px] text-muted-foreground">Drafts</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-secondary">
                      <p className="text-lg font-bold text-emerald-400">{posts.filter(p => p.category === "video").length}</p>
                      <p className="text-[10px] text-muted-foreground">Videos</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-secondary">
                      <p className="text-lg font-bold text-violet-400">{posts.filter(p => p.category === "news").length}</p>
                      <p className="text-[10px] text-muted-foreground">News</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* === POSTS TAB === */}
          {tab === "posts" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {editingPost ? (
                <Card className="max-w-3xl bg-card border-border">
                  <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="text-lg">{editingPost.id ? "Edit Post" : "New Post"}</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => { setEditingPost(null); setPostImageFile(null); setPostVideoFile(null); }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input placeholder="Title" value={editingPost.title || ""} onChange={e => setEditingPost({ ...editingPost, title: e.target.value })} className="bg-secondary border-border" />
                    <Input placeholder="Excerpt" value={editingPost.excerpt || ""} onChange={e => setEditingPost({ ...editingPost, excerpt: e.target.value })} className="bg-secondary border-border" />
                    <Textarea placeholder="Content (Markdown)" value={editingPost.content || ""} onChange={e => setEditingPost({ ...editingPost, content: e.target.value })} className="bg-secondary border-border min-h-[200px]" />
                    <div className="grid grid-cols-2 gap-4">
                      <select value={editingPost.category || "blog"} onChange={e => setEditingPost({ ...editingPost, category: e.target.value })}
                        className="rounded-lg bg-secondary border border-border px-3 py-2 text-sm text-foreground">
                        <option value="news">News</option>
                        <option value="blog">Blog</option>
                        <option value="video">Video</option>
                        <option value="documentary">Documentary</option>
                      </select>
                      <Input placeholder="Author" value={editingPost.author || ""} onChange={e => setEditingPost({ ...editingPost, author: e.target.value })} className="bg-secondary border-border" />
                    </div>
                    <Input placeholder="Tags (comma separated)" value={(editingPost.tags || []).join(", ")}
                      onChange={e => setEditingPost({ ...editingPost, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })}
                      className="bg-secondary border-border" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2 p-4 rounded-lg bg-secondary/50 border border-border">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                          <Upload className="w-4 h-4 text-primary" /> Cover Image
                        </label>
                        <input type="file" accept="image/*" onChange={e => setPostImageFile(e.target.files?.[0] || null)}
                          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20" />
                        {editingPost.image_url && !postImageFile && (
                          <img src={editingPost.image_url} alt="" className="w-full h-32 object-cover rounded-lg border border-border" />
                        )}
                      </div>
                      <div className="space-y-2 p-4 rounded-lg bg-secondary/50 border border-border">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                          <Upload className="w-4 h-4 text-accent" /> Video
                        </label>
                        <Input placeholder="YouTube URL or any video embed URL" value={editingPost.video_url || ""}
                          onChange={e => setEditingPost({ ...editingPost, video_url: e.target.value })} className="bg-secondary border-border" />
                        <p className="text-[10px] text-muted-foreground">Paste a YouTube link (e.g. https://youtube.com/watch?v=...) or embed URL</p>
                        <input type="file" accept="video/*" onChange={e => setPostVideoFile(e.target.files?.[0] || null)}
                          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-accent/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-accent hover:file:bg-accent/20" />
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button onClick={savePost} className="gradient-cyber font-semibold">Save Post</Button>
                      <Button variant="outline" onClick={() => setEditingPost({ ...editingPost, published: !(editingPost.published ?? true) })}>
                        {editingPost.published !== false ? <><EyeOff className="w-4 h-4 mr-1" /> Draft</> : <><Eye className="w-4 h-4 mr-1" /> Publish</>}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{posts.length} total posts</p>
                    <Button onClick={() => setEditingPost({ category: "blog", author: "SafeNet Voices Team", published: true, tags: [] })} className="gradient-cyber font-semibold">
                      <Plus className="w-4 h-4 mr-2" /> New Post
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {posts.filter(p => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase())).map((post, i) => (
                      <motion.div key={post.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                        className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-all group">
                        {post.image_url ? (
                          <img src={post.image_url} alt="" className="w-14 h-14 object-cover rounded-lg" />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-secondary flex items-center justify-center">
                            <FileText className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-foreground text-sm truncate group-hover:text-primary transition-colors">{post.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{post.category}</span>
                            <span className="text-xs text-muted-foreground">· {post.author}</span>
                            <span className="text-xs text-muted-foreground">· {new Date(post.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${post.published ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                          {post.published ? "Published" : "Draft"}
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="sm" onClick={() => togglePublish(post)} className="h-8 w-8 p-0">
                            {post.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setEditingPost(post)} className="h-8 w-8 p-0">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => deletePost(post.id)} className="h-8 w-8 p-0 hover:text-destructive">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* === TEAM TAB === */}
          {tab === "team" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {editingMember ? (
                <Card className="max-w-2xl bg-card border-border">
                  <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="text-lg">{editingMember.id ? "Edit Member" : "Add Member"}</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => { setEditingMember(null); setMemberImageFile(null); }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="Name" value={editingMember.name || ""} onChange={e => setEditingMember({ ...editingMember, name: e.target.value })} className="bg-secondary border-border" />
                      <Input placeholder="Role" value={editingMember.role || ""} onChange={e => setEditingMember({ ...editingMember, role: e.target.value })} className="bg-secondary border-border" />
                    </div>
                    <Textarea placeholder="Bio" value={editingMember.bio || ""} onChange={e => setEditingMember({ ...editingMember, bio: e.target.value })} className="bg-secondary border-border" />
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="LinkedIn URL" value={editingMember.linkedin || ""} onChange={e => setEditingMember({ ...editingMember, linkedin: e.target.value })} className="bg-secondary border-border" />
                      <Input type="number" placeholder="Sort Order" value={editingMember.sort_order || 0}
                        onChange={e => setEditingMember({ ...editingMember, sort_order: parseInt(e.target.value) || 0 })} className="bg-secondary border-border" />
                    </div>
                    <Input placeholder="Specialties (comma separated)" value={(editingMember.specialties || []).join(", ")}
                      onChange={e => setEditingMember({ ...editingMember, specialties: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
                      className="bg-secondary border-border" />
                    <div className="space-y-2 p-4 rounded-lg bg-secondary/50 border border-border">
                      <label className="text-sm font-medium text-foreground flex items-center gap-2"><Upload className="w-4 h-4 text-primary" /> Photo</label>
                      <input type="file" accept="image/*" onChange={e => setMemberImageFile(e.target.files?.[0] || null)}
                        className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20" />
                      {editingMember.image_url && !memberImageFile && (
                        <img src={editingMember.image_url} alt="" className="w-20 h-20 object-cover rounded-full border border-border" />
                      )}
                    </div>
                    <Button onClick={saveMember} className="gradient-cyber font-semibold">Save Member</Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{team.length} team members</p>
                    <Button onClick={() => setEditingMember({ sort_order: team.length, specialties: [] })} className="gradient-cyber font-semibold">
                      <Plus className="w-4 h-4 mr-2" /> Add Member
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {team.map((member, i) => (
                      <motion.div key={member.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                        <Card className="bg-card border-border hover:border-primary/20 transition-all group">
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between mb-3">
                              {member.image_url ? (
                                <img src={member.image_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-primary">
                                  {member.name.split(" ").map(n => n[0]).join("")}
                                </div>
                              )}
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="ghost" size="sm" onClick={() => setEditingMember(member)} className="h-7 w-7 p-0">
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => deleteMember(member.id)} className="h-7 w-7 p-0 hover:text-destructive">
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            <h3 className="font-semibold text-foreground text-sm">{member.name}</h3>
                            <p className="text-xs text-primary font-medium">{member.role}</p>
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{member.bio}</p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* === MESSAGES TAB === */}
          {tab === "messages" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <p className="text-sm text-muted-foreground">{messages.length} total messages</p>
              <div className="space-y-3">
                {messages.filter(m => !searchQuery || m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.message.toLowerCase().includes(searchQuery.toLowerCase())).map((msg, i) => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                    <Card className="bg-card border-border">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                            {msg.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-foreground text-sm">{msg.name}</span>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(msg.created_at).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">{msg.email}</p>
                            {msg.subject && <p className="text-sm text-primary font-medium mt-1">{msg.subject}</p>}
                            <p className="text-sm text-muted-foreground mt-1">{msg.message}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
                {messages.length === 0 && <p className="text-muted-foreground text-sm text-center py-12">No messages yet</p>}
              </div>
            </motion.div>
          )}

          {/* === SUBSCRIBERS TAB === */}
          {tab === "subscribers" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <p className="text-sm text-muted-foreground">{subscribers.length} subscribers</p>
              <Card className="bg-card border-border overflow-hidden">
                <div className="divide-y divide-border">
                  {subscribers.filter(s => !searchQuery || s.email.toLowerCase().includes(searchQuery.toLowerCase())).map((sub, i) => (
                    <motion.div key={sub.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-secondary/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Mail className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <span className="text-sm text-foreground">{sub.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${sub.subscribed ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                          {sub.subscribed ? "Active" : "Unsubscribed"}
                        </span>
                        <span className="text-xs text-muted-foreground">{new Date(sub.created_at).toLocaleDateString()}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
                {subscribers.length === 0 && <p className="text-muted-foreground text-sm text-center py-12">No subscribers yet</p>}
              </Card>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
