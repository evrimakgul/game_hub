import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = {
  title: "Game Hub",
  description: "Phase-0 MVP"
};

export default async function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return (
    <html lang="en">
      <body>
        <main className="stack">
          <div className="row card" style={{ justifyContent: "space-between" }}>
            <div className="row">
              <Link href={user ? "/campaigns" : "/login"}>Game Hub</Link>
            </div>
            <div className="row">
              {user ? (
                <>
                  <span className="muted">{user.email}</span>
                  <form action={signOut}>
                    <button type="submit" className="secondary">
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <Link href="/login">Sign in</Link>
              )}
            </div>
          </div>
          {children}
        </main>
      </body>
    </html>
  );
}
