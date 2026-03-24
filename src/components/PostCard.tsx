"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MessageSquare, Send, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export function PostCard({ post, currentUserId }: { post: any, currentUserId: string | null }) {
  const [likes, setLikes] = useState(post.like_count);
  const [isLiked, setIsLiked] = useState(false); // Assumes false initially; a real app fetches if the user liked it
  const [comments, setComments] = useState<any[]>([]);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [loadingComment, setLoadingComment] = useState(false);

  const handleLike = async () => {
    if (!currentUserId) return;
    try {
      if (isLiked) {
        setLikes((prev: number) => prev - 1);
        setIsLiked(false);
        await fetch(`/api/posts/${post.id}/like`, { method: "DELETE" });
      } else {
        setLikes((prev: number) => prev + 1);
        setIsLiked(true);
        await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadComments = async () => {
    if (!showComments) {
      const res = await fetch(`/api/posts/${post.id}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments);
      }
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUserId) return;
    
    setLoadingComment(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment })
      });
      if (res.ok) {
        const commentData = await res.json();
        setComments(prev => [...prev, commentData]);
        setCommentCount((prev: number) => prev + 1);
        setNewComment("");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        window.location.reload();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        <div className="flex gap-4">
          <Link href={`/profile/${post.author.username || post.author.id}`}>
             <Avatar className="h-10 w-10 cursor-pointer">
               <AvatarImage src={post.author.avatar_url || ""} />
               <AvatarFallback>{post.author.first_name?.[0] || "U"}</AvatarFallback>
             </Avatar>
          </Link>
          <div className="flex-1 overflow-hidden">
            <Link href={`/profile/${post.author.username || post.author.id}`} className="flex items-center gap-2 hover:underline w-fit">
              <span className="font-semibold">{post.author.first_name} {post.author.last_name}</span>
              <span className="text-gray-500 text-sm">@{post.author.username}</span>
              <span className="text-gray-400 text-sm">· {new Date(post.created_at).toLocaleDateString()}</span>
            </Link>
            
            <p className="mt-2 text-gray-900 whitespace-pre-wrap word-break">{post.content}</p>
            
            {post.image_url && (
              <div className="mt-3 rounded-xl overflow-hidden border">
                <img src={post.image_url} alt="Post image" className="w-full h-auto max-h-96 object-cover" />
              </div>
            )}

            <div className="mt-4 flex justify-between items-center text-gray-500">
               <div className="flex gap-6">
                 <button onClick={handleLike} className={`flex items-center gap-2 transition-colors ${isLiked ? 'text-red-500' : 'hover:text-red-500'}`}>
                    <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="text-sm font-medium">{likes}</span>
                 </button>
                 <button onClick={loadComments} className="flex items-center gap-2 hover:text-blue-500 transition-colors">
                    <MessageSquare className="h-5 w-5" />
                    <span className="text-sm font-medium">{commentCount}</span>
                 </button>
               </div>
               
               {currentUserId === post.author.id && (
                 <button onClick={handleDelete} className="hover:text-red-500 transition-colors" title="Delete post">
                   <Trash2 className="h-5 w-5" />
                 </button>
               )}
            </div>
            
            {showComments && (
              <div className="mt-4 border-t pt-4 space-y-4">
                 {comments.map((comment: any) => (
                    <div key={comment.id} className="flex gap-3">
                       <Avatar className="h-8 w-8">
                         <AvatarImage src={comment.user.avatar_url || ""} />
                         <AvatarFallback>{comment.user.first_name?.[0] || "U"}</AvatarFallback>
                       </Avatar>
                       <div className="bg-gray-100 rounded-2xl px-4 py-2 flex-1">
                          <p className="font-semibold text-sm">{comment.user.first_name} {comment.user.last_name}</p>
                          <p className="text-sm text-gray-800">{comment.content}</p>
                       </div>
                    </div>
                 ))}
                 
                 {currentUserId && (
                   <form onSubmit={handleAddComment} className="flex gap-2 items-center mt-2">
                     <Avatar className="h-8 w-8">
                        <AvatarFallback>U</AvatarFallback>
                     </Avatar>
                     <Input 
                       className="rounded-full flex-1" 
                       placeholder="Write a comment..." 
                       value={newComment} 
                       onChange={(e) => setNewComment(e.target.value)}
                     />
                     <Button type="submit" size="icon" variant="ghost" disabled={!newComment.trim() || loadingComment}>
                        <Send className="h-4 w-4 text-blue-500" />
                     </Button>
                   </form>
                 )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
