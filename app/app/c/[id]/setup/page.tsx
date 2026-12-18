import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Live } from "@/components/live";
import { Mark } from "@/components/mark";
import { getCampaign, getDashboard } from "@/lib/data";
import { NewPost } from "../new-post";
import { PasteGuide } from "./guide";

async function sledOrigin() {
  if (process.env.NEXT_PUBLIC_APP_URL && process.env.VERCEL_ENV === "production") {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function Setup({ params }: PageProps<"/app/c/[id]/setup">) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();
  const [origin, { links }] = await Promise.all([sledOrigin(), getDashboard(id)]);

  const scriptTag = `<script defer src="${origin}/sled.js" data-campaign="${campaign.id}"></script>`;
  const visited = links.find((l) => l.visits > 0);

  return (
    <>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h1 className="big t1">Two things to paste.</h1>
          <Link href={`/app/c/${id}`} className="act">
            Go to your dashboard
          </Link>
        </div>
        <PasteGuide scriptTag={scriptTag} />
        <p className="mt-5 max-w-[46em]">
          The <code>if</code> keeps your signup working even when an ad blocker stops Sled. Not your
          job? Send this page&rsquo;s code to whoever builds your site.
        </p>
      </div>

      <section className="wrap mt-[9vh] mb-8 flex flex-wrap items-end justify-between gap-x-16 gap-y-5" aria-live="polite">
        {!visited && <Live every={4} />}
        <h2 className="big t1">
          {visited ? "It works" : "Is it working"}
          <span className="text-link">
            <Mark answered={!!visited} once={`visit_${id}`} />
          </span>
        </h2>
        <p className="max-w-[26em] text-[20px]">
          {visited ? (
            <>
              The first visit came in through <span className="hl font-semibold">{visited.ref}</span>.
            </>
          ) : (
            <>Make a link below and open it yourself. The question answers itself when your visit arrives.</>
          )}
        </p>
      </section>
      <NewPost campaignId={id} places={[...new Set(links.map((l) => l.place))]} />

      <section className="wrap pt-[9vh]">
        <h2 className="big t2">What Sled cannot see</h2>
        <ul className="mt-8 max-w-[46em] list-disc space-y-2 pl-6">
          <li>Someone who sees a post and later types your address.</li>
          <li>Someone who clicks on a phone and signs up on a laptop.</li>
          <li>Landing on www.myapp.com and signing up on app.myapp.com.</li>
          <li>Visitors with ad blockers, private windows that close, or cleared storage.</li>
          <li>A copied link still counts for the place it was made for.</li>
        </ul>
        <p className="mt-8 max-w-[46em]">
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
    <Suspense fallback={<p className="wrap">Loading…</p>}>
      <Setup {...props} />
    </Suspense>
  );
}
