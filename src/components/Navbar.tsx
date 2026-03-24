"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut, Home, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function Navbar() {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    // Call our API route which clears cookies
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh(); // Force a full reload to clear state
  };

  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-blue-600">
          SocialConnect
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/profile/me">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </Link>
          {/* Create Post Button redirects to Feed where creation exists */}
          <Link href="/">
            <Button variant="default" size="sm" className="gap-2">
              <PenSquare className="h-4 w-4" />
              Post
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
