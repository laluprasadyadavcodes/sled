import Link from "next/link";
import { Suspense } from "react";
import { listCampaigns } from "@/lib/data";

export const metadata = { title: "Campaigns · Sled" };

async function Campaigns() {
  const campaigns = await listCampaigns();

  if (campaigns.length === 0) {
    return (
      <div className="panel flex flex-col items-start gap-5 p-8">
        <h2 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">
          Nothing to trace yet.
        </h2>
        <p>A campaign is one launch: a name and your project&apos;s address.</p>
        <Link href="/app/new" className="btn">
          Create your first campaign
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">Campaigns</h1>
        <Link href="/app/new" className="btn">
          New campaign
        </Link>
      </div>
      <ul className="flex flex-col gap-3" aria-label="Your campaigns">
        {campaigns.map((c) => (
          <li key={c.id}>
            <Link
              href={`/app/c/${c.id}`}
              className="panel flex flex-col gap-1 p-5 hover:outline-2 hover:outline-ink/30"
            >
              <span className="text-[20px] font-semibold">{c.name}</span>
              <span className="text-[16px] break-all opacity-80">{c.url}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<p>Loading your campaigns…</p>}>
      <Campaigns />
    </Suspense>
  );
}
