import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const supabase = await createClient();
    const { userId } = await params;
    
    const { data: follows, error } = await supabase
      .from("follows")
      .select("follower:profiles!follower_id(id, username, first_name, last_name, avatar_url)")
      .eq("following_id", userId);

    if (error) throw error;
    
    const followers = follows?.map(f => f.follower) || [];
    return NextResponse.json({ followers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
