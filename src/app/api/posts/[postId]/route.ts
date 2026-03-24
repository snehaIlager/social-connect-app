import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ postId: string }> }) {
  try {
    const supabase = await createClient();
    const { postId } = await params;

    const { data: post, error } = await supabase
      .from("posts")
      .select("*, author:profiles(id, username, first_name, last_name, avatar_url)")
      .eq("id", postId)
      .single();

    if (error || !post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json(post);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ postId: string }> }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { postId } = await params;
    const { content } = await request.json();

    const { data: post } = await supabase.from("posts").select("author_id").eq("id", postId).single();
    if (post?.author_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { data: updatedPost, error } = await supabase
      .from("posts")
      .update({ content, updated_at: new Date().toISOString() })
      .eq("id", postId)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(updatedPost);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ postId: string }> }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { postId } = await params;

    const { data: post } = await supabase.from("posts").select("author_id").eq("id", postId).single();
    if (post?.author_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { error } = await supabase.from("posts").delete().eq("id", postId);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
