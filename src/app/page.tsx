"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";

export default function FeedPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  
  const supabase = createClient();

  const fetchFeed = async () => {
    setFetching(true);
    try {
      const res = await fetch("/api/feed");
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFetching(false);
    }
  };

  const fetchSuggestedUsers = async () => {
    try {
      const res = await fetch("/api/users?limit=6");
      if (res.ok) {
        const data = await res.json();
        setSuggestedUsers(data.users || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const init = async () => {
       const { data: { user } } = await supabase.auth.getUser();
       if (user) setCurrentUserId(user.id);
       fetchFeed();
       fetchSuggestedUsers();
    };
    init();
  }, [supabase]);

  const handlePostSubmit = async () => {
    if (!content.trim()) return;
    setLoading(true);

    try {
      let image_url = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;
        
        const { error: uploadError } = await supabase.storage
          .from("post-images")
          .upload(filePath, imageFile);
          
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("post-images")
          .getPublicUrl(filePath);

        image_url = publicUrl;
      }

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, image_url }),
      });

      if (!res.ok) throw new Error("Failed to post");

      setContent("");
      setImageFile(null);
      fetchFeed(); // Refresh feed
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto max-w-5xl px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Create Post Area */}
          <Card className="mb-8">
            <CardContent className="pt-6">
               <Textarea 
                 placeholder="What's on your mind?" 
                 value={content}
                 onChange={(e) => setContent(e.target.value)}
                 maxLength={280}
                 className="min-h-[100px] mb-4 border-none resize-none focus-visible:ring-0 text-lg p-0"
               />
               
               {imageFile && (
                 <div className="mb-4 relative">
                   <img src={URL.createObjectURL(imageFile)} alt="Preview" className="w-full h-auto rounded-lg max-h-64 object-cover" />
                   <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => setImageFile(null)}>Remove</Button>
                 </div>
               )}

               <div className="flex justify-between items-center border-t pt-4">
                 <div className="flex items-center gap-2">
                   <Button variant="ghost" size="icon" asChild>
                     <label className="cursor-pointer text-blue-500 hover:text-blue-600">
                       <ImageIcon className="h-5 w-5" />
                       <input type="file" accept="image/jpeg, image/png" className="hidden" onChange={(e) => {
                         if (e.target.files && e.target.files.length > 0) setImageFile(e.target.files[0]);
                       }} />
                     </label>
                   </Button>
                   <span className="text-xs text-gray-500">{content.length}/280</span>
                 </div>
                 
                 <Button onClick={handlePostSubmit} disabled={loading || !content.trim()} className="rounded-full px-6 font-semibold">
                    {loading ? "Posting..." : "Post"}
                 </Button>
               </div>
            </CardContent>
          </Card>

          {/* Feed List */}
          <div className="space-y-4">
            {fetching ? (
              <p className="text-center text-gray-500">Loading feed...</p>
            ) : posts.length === 0 ? (
              <p className="text-center text-gray-500 mt-8">No posts to display. Start following someone or create a post!</p>
            ) : (
              posts.map(post => <PostCard key={post.id} post={post} currentUserId={currentUserId} />)
            )}
          </div>
        </div>

        {/* Suggested Sidebar */}
        <div className="hidden lg:block space-y-6">
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-bold text-gray-900 mb-4">Discover Users</h3>
              <div className="space-y-4">
                {suggestedUsers.filter(u => u.id !== currentUserId).slice(0, 5).map(u => (
                  <div key={u.id} className="flex items-center justify-between">
                    <Link href={`/profile/${u.username}`} className="flex items-center gap-2 hover:underline">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={u.avatar_url || ""} />
                        <AvatarFallback>{u.first_name?.[0] || u.username?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col text-sm">
                        <span className="font-semibold text-gray-900 truncate max-w-[100px]">{u.first_name} {u.last_name}</span>
                        <span className="text-gray-500 truncate max-w-[100px]">@{u.username}</span>
                      </div>
                    </Link>
                    <Link href={`/profile/${u.username}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                  </div>
                ))}
                {suggestedUsers.filter(u => u.id !== currentUserId).length === 0 && (
                  <p className="text-xs text-center text-gray-500">No users found.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
