import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const supabase = await createClient();
    const { userId } = await params;

    // We can lookup by either ID or username depending on the route design.
    // The spec says /api/users/{user_id}/ but also we have /profile/[username]
    // Let's support both or just ID here.
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, username, first_name, last_name, bio, location, website, avatar_url, posts_count")
      .eq("id", userId)
      .single();

    if (error || !profile) {
      // Try by username if not found by UUID
      const { data: profileByUsername } = await supabase
        .from("profiles")
        .select("id, username, first_name, last_name, bio, location, website, avatar_url, posts_count")
        .eq("username", userId)
        .single();
        
      if (!profileByUsername) {
         return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      return NextResponse.json(profileByUsername);
    }

    return NextResponse.json(profile);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
