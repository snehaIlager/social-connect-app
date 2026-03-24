"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MapPin, Link as LinkIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PostCard } from "@/components/PostCard";

export default function ProfilePage() {
  const { username } = useParams() as { username: string };
  const [profile, setProfile] = useState<any>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followingCount, setFollowingCount] = useState(0);
  const [followerCount, setFollowerCount] = useState(0);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const loadProfileAndPosts = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) setCurrentUserId(user.id);
        
        let targetId = username;
        if (username === "me") {
           if (!user) return router.push("/login");
           targetId = user.id;
        }

        // Fetch Profile
        const res = await fetch(`/api/users/${targetId}`);
        if (!res.ok) {
           if (username === "me") {
              // Ghost account detected (auth exists, profile doesn't).
              await supabase.auth.signOut();
              await fetch("/api/auth/logout", { method: "POST" });
              router.push("/login");
              return;
           }
           return setLoading(false);
        }
        const profileData = await res.json();
        setProfile(profileData);
        
        if (user && profileData.id === user.id) {
           setIsOwnProfile(true);
        } else if (user) {
           // Check if following
           const { data: follow } = await supabase
             .from("follows")
             .select("*")
             .eq("follower_id", user.id)
             .eq("following_id", profileData.id)
             .single();
           if (follow) setIsFollowing(true);
        }

        // Fetch Follower & Following counts
        const { count: followers } = await supabase
          .from("follows")
          .select("*", { count: 'exact', head: true })
          .eq("following_id", profileData.id);
          
        const { count: following } = await supabase
          .from("follows")
          .select("*", { count: 'exact', head: true })
          .eq("follower_id", profileData.id);
          
        setFollowerCount(followers || 0);
        setFollowingCount(following || 0);

        // Fetch user posts
        const postsRes = await fetch(`/api/posts?userId=${profileData.id}`);
        if (postsRes.ok) {
           const pData = await postsRes.json();
           setPosts(pData.posts || []);
        }

      } catch (e) {
        console.error("Error loading profile", e);
      } finally {
        setLoading(false);
      }
    };
    loadProfileAndPosts();
  }, [username, router, supabase]);

  const handleFollowToggle = async () => {
    if (!profile || !currentUserId) return;
    try {
      if (isFollowing) {
        await fetch(`/api/users/${profile.id}/follow`, { method: "DELETE" });
        setIsFollowing(false);
      } else {
        await fetch(`/api/users/${profile.id}/follow`, { method: "POST" });
        setIsFollowing(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!profile) return <div className="p-8 text-center text-gray-500">User not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      {/* Cover placeholder */}
      <div className="h-48 bg-blue-100 w-full" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="relative -mt-16 flex justify-between items-end mb-4">
           <Avatar className="h-32 w-32 border-4 border-white">
              <AvatarImage src={profile.avatar_url || ""} />
              <AvatarFallback className="text-4xl bg-white text-gray-400">{profile.first_name?.[0] || profile.username?.[0] || "U"}</AvatarFallback>
           </Avatar>
           
           <div>
             {isOwnProfile ? (
                 <Button variant="outline" onClick={() => router.push("/profile/edit")}>Edit Profile</Button>
             ) : (
                 <Button variant={isFollowing ? "outline" : "default"} onClick={handleFollowToggle}>
                   {isFollowing ? "Unfollow" : "Follow"}
                 </Button>
             )}
           </div>
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-bold">{profile.first_name} {profile.last_name}</h1>
          <p className="text-gray-500">@{profile.username}</p>
        </div>

        {profile.bio && (
           <div className="mt-4 text-gray-800">
             <p>{profile.bio}</p>
           </div>
        )}

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
          {profile.location && (
            <div className="flex items-center gap-1">
               <MapPin className="h-4 w-4" /> {profile.location}
            </div>
          )}
          {profile.website && (
            <div className="flex items-center gap-1">
               <LinkIcon className="h-4 w-4" /> <a href={profile.website} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">{profile.website}</a>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-6 border-b border-gray-200 pb-4">
           <div className="flex gap-1 items-center font-semibold">
              <span>{profile.posts_count || 0}</span>
              <span className="text-gray-500 font-normal">Posts</span>
           </div>
           <div className="flex gap-1 items-center font-semibold">
              <span>{followerCount}</span>
              <span className="text-gray-500 font-normal">Followers</span>
           </div>
           <div className="flex gap-1 items-center font-semibold">
              <span>{followingCount}</span>
              <span className="text-gray-500 font-normal">Following</span>
           </div>
        </div>

        {/* Posts Feed Area */}
        <div className="mt-8 space-y-4 pb-12">
           <h3 className="text-lg font-bold mb-4">Posts</h3>
           {posts.length === 0 ? (
             <p className="text-gray-500 text-sm">No posts to display yet.</p>
           ) : (
             posts.map(post => <PostCard key={post.id} post={post} currentUserId={currentUserId} />)
           )}
        </div>
      </div>
    </div>
  );
}
