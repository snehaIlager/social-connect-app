"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon } from "lucide-react";
import { PostCard } from "@/components/PostCard";

export default function FeedPage() {
  const [posts, setPosts] = useState<any[]>([]);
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

  useEffect(() => {
    const init = async () => {
       const { data: { user } } = await supabase.auth.getUser();
       if (user) setCurrentUserId(user.id);
       fetchFeed();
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
      
      <main className="flex-1 container mx-auto max-w-2xl px-4 py-8">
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
      </main>
    </div>
  );
}
