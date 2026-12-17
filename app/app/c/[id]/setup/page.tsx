import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyButton } from "@/components/copy-button";
import { getCampaign } from "@/lib/data";

async function sledOrigin() {
  if (process.env.NEXT_PUBLIC_APP_URL && process.env.VERCEL_ENV === "production") {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function Code({ code, label }: { code: string; label: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-ink p-4 text-white sm:flex-row sm:items-start sm:justify-between">
      <pre className="overflow-x-auto text-[14px] leading-snug whitespace-pre-wrap break-all">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} label={label} className="btn shrink-0 bg-white text-ink" />
    </div>
  );
}

async function Setup({ params }: PageProps<"/app/c/[id]/setup">) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();
  const origin = await sledOrigin();

  const scriptTag = `<script defer src="${origin}/sled.js" data-campaign="${campaign.id}"></script>`;
  const signupCode = `// After a signup succeeds:\nif (window.sled) await window.sled.signup();`;

  return (
    <>
      <Link href={`/app/c/${id}`} className="text-[16px] font-medium underline">
        Back to {campaign.name}
      </Link>
      <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">Setup</h1>
      <p className="max-w-2xl">Two small pieces of code on your site. Ask your developer, or paste them yourself.</p>

      <section className="panel flex flex-col gap-4 p-5 sm:p-6">
        <h2 className="text-[20px] font-semibold">1. Add the script to every page</h2>
        <p className="text-[16px]">
          Paste this inside the <code>&lt;head&gt;</code> of your site. It notices when someone
          arrives from one of your links and counts the visit.
        </p>
        <Code code={scriptTag} label="Copy script" />
      </section>

      <section className="panel flex flex-col gap-4 p-5 sm:p-6">
        <h2 className="text-[20px] font-semibold">2. Count signups</h2>
        <p className="text-[16px]">
          Run this right after someone signs up, for example after your signup form saves. The{" "}
          <code>if</code> keeps your signup working even when an ad blocker stops Sled.
        </p>
        <Code code={signupCode} label="Copy code" />
      </section>

      <section className="panel flex flex-col gap-3 p-5 sm:p-6">
        <h2 className="text-[20px] font-semibold">3. Check it works</h2>
        <ol className="list-decimal pl-6 text-[16px]">
          <li>Make a link on the dashboard and open it in a private window.</li>
          <li>Refresh the dashboard. One visit should appear.</li>
          <li>Sign up on your site in that window. One signup should appear.</li>
        </ol>
      </section>

      <section className="panel flex flex-col gap-3 p-5 sm:p-6">
        <h2 className="text-[20px] font-semibold">What Sled cannot see</h2>
        <ul className="list-disc pl-6 text-[16px]">
          <li>Someone who sees a post and later types your address.</li>
          <li>Someone who clicks on a phone and signs up on a laptop.</li>
          <li>Landing on www.myapp.com and signing up on app.myapp.com.</li>
          <li>Visitors with ad blockers, private windows that close, or cleared storage.</li>
          <li>A copied link still counts for the place it was made for.</li>
        </ul>
        <p className="text-[14px]">
          Sled stores a random visitor ID in the visitor&apos;s browser, only after they open one of
          your links. No names, emails or IP addresses. Some countries need you to mention this in
          your privacy notice.
        </p>
      </section>
    </>
  );
}

export default function SetupPage(props: PageProps<"/app/c/[id]/setup">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Setup {...props} />
    </Suspense>
  );
}
