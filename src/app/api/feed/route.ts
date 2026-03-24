import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    // Use auth.getUser() to get the current loaded user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    // To get personalized feed: we need posts from users that the current user follows, plus their own posts.
    // We can do this with an `in` filter or a database function.
    // For simplicity in a basic assessment, we can query followers first.
    const { data: following } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id);

    const followingIds = following ? following.map(f => f.following_id) : [];
    const feedUserIds = [...followingIds, user.id];

    const { data: posts, error } = await supabase
      .from("posts")
      .select(`
        *,
        author:profiles(id, username, first_name, last_name, avatar_url)
      `)
      .in("author_id", feedUserIds)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({ posts });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
