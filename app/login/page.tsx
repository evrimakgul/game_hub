import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { createClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/campaigns");
  }

  return (
    <section className="card stack">
      <h1>Sign in</h1>
      <p className="muted">Use email/password or OAuth.</p>
      <AuthForm />
    </section>
  );
}
