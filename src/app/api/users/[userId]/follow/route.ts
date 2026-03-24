import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const supabase = await createClient();
    const { userId: followingId } = await params; // The user to follow
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.id === followingId) return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });

    const { error } = await supabase
      .from("follows")
      .insert({
        follower_id: user.id,
        following_id: followingId
      });

    if (error) {
       if (error.code === '23505') return NextResponse.json({ message: "Already following" }, { status: 200 });
       throw error;
    }

    return NextResponse.json({ message: "Followed successfully" }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const supabase = await createClient();
    const { userId: followingId } = await params;
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { error } = await supabase
      .from("follows")
      .delete()
      .eq("follower_id", user.id)
      .eq("following_id", followingId);

    if (error) throw error;

    return NextResponse.json({ message: "Unfollowed successfully" }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
