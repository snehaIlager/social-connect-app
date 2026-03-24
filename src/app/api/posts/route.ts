import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { content, image_url } = await request.json();

    if (!content || content.length > 280) {
      return NextResponse.json({ error: "Content is required and must be max 280 chars" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("posts")
      .insert({
        author_id: user.id,
        content,
        image_url,
      })
      .select(`
        *,
        author:profiles(id, username, first_name, last_name, avatar_url)
      `)
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    
    // Pagination (simple limit/offset)
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    // Optional user filter
    const userId = searchParams.get("userId");

    let query = supabase
      .from("posts")
      .select(`
        *,
        author:profiles(id, username, first_name, last_name, avatar_url)
      `, { count: 'exact' })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (userId) {
      query = query.eq("author_id", userId);
    }

    const { data, count, error } = await query;

    if (error) throw error;

    return NextResponse.json({ posts: data, count });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
