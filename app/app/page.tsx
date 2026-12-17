import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

// T1.1 check: a server page that reads the session.
// T1.4 protects this page; T2.1 turns it into the campaign list.
async function SessionStatus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;

  return (
    <p data-testid="session-status">
      {email ? `Signed in as ${email}` : "Not signed in"}
    </p>
  );
}

export default function AppPage() {
  return (
    <main className="p-8">
      <Suspense fallback={<p>Checking session…</p>}>
        <SessionStatus />
      </Suspense>
    </main>
  );
}
