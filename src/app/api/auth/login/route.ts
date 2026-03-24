import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { email, username, password } = await request.json();

    if ((!email && !username) || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    const supabase = await createClient();
    
    let loginEmail = email;

    // Handle username login (lookup email by username)
    if (username && !email) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("email")
        .eq("username", username)
        .single();
        
      if (!profile) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      
      loginEmail = profile.email;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    // Fetch user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    return NextResponse.json({ token: data.session?.access_token, user: profile });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
