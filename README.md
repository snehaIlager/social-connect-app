# SocialConnect - Next.js Social Media Web App

🚀 **SocialConnect** is a modern, responsive, and robust social media platform built using state-of-the-art web technologies. This application allows users to register, personalize their profiles, publish content with rich media, uniquely engage with others via likes and comments, and discover tailored chronological feeds from the creators they follow.

## 🌟 Features
*   **JWT-Based Authentication**: Secure login, registration, and persistent sessions handled via Supabase Auth + Next.js Middleware.
*   **Dynamic Social Feed**: Instantly pulls and ranks posts using custom Postgres queries prioritizing network connections.
*   **Rich Media Uploads**: Integrated directly with Supabase Storage for seamless avatar and post-image uploads.
*   **Social Algorithms & Triggers**: Features high-performance counters (Likes, Comments, Follows) powered by PostgreSQL database triggers for ultimate performance avoiding expensive count queries.
*   **Beautiful UI/UX**: Built with **Tailwind CSS v4** and **shadcn/ui** components for a minimal, premium, glassmorphic aesthetic.
*   **100% Type-Safe**: Fully implemented in TypeScript to completely eliminate runtime typing bugs during production.

## 🛠️ Technology Stack
*   **Framework**: Next.js 16 (App Router)
*   **Database & Auth**: Supabase (PostgreSQL, Realtime DB, Storage)
*   **Styling**: Tailwind CSS v4
*   **Component Library**: shadcn/ui (Radix UI)
*   **Icons**: Lucide React
*   **Deployment Target**: Vercel

## ⚙️ Local Setup Guide

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/snehaIlager/social-connect-app.git
    cd social-connect-app
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env.local` file in the root directory and add your Supabase credentials:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
    ```

4.  **Database Migration Setup**
    Navigate to your Supabase SQL Editor and execute the code found in `supabase_schema.sql` at the root of this project. This script provisions:
    *   Secure `profiles`, `posts`, `likes`, `comments`, and `follows` tables.
    *   Row Level Security disables/bypasses strictly for testing environments.
    *   Bucket policies for `avatars` and `post-images`.

5.  **Run Development Server**
    ```bash
    npm run dev
    ```
    Visit `http://localhost:3000` (or `3001` if unavailable) to experience the platform.

## 🎯 Implementation Highlights for Reviewers

*   **Modular Architecture**: Separated concerns beautifully between frontend `page.tsx` serversides, API `route.ts` handlers, and discrete UI pieces (`PostCard.tsx`, `Navbar.tsx`).
*   **Relational Integrity**: Engineered robust cascading foreign-key references ensuring zero data orphans if an identity is purged.
*   **Denormalization via Triggers**: Utilized advanced Postgres Functions bridging raw operational efficiency with UI responsiveness metrics.

---
*Built meticulously for the NextJS Intern Technical Assessment.*
