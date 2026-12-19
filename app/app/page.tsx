import Link from "next/link";
import { Suspense } from "react";
import { Question } from "@/components/question";
import { listCampaigns } from "@/lib/data";

export const metadata = { title: "Campaigns · Sled" };

async function Campaigns() {
  const campaigns = await listCampaigns();

  if (campaigns.length === 0) {
    return (
      <div className="wrap flex flex-col items-start gap-8 pt-[4vh]">
        <h1 className="big t1">Nothing to trace yet.</h1>
        <p className="text-[20px]">A campaign is one launch: a name and your project&apos;s address.</p>
        <Link href="/app/new" className="btn">
          Create your first campaign
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap pt-[2vh]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="big t1">
          <Question>Which launch</Question>
        </h1>
        <Link href="/app/new" className="btn">
          New campaign
        </Link>
      </div>
      <ul className="mt-12 border-b-[3px] border-ink" aria-label="Your campaigns">
        {campaigns.map((c) => (
          <li key={c.id} className="border-t-[3px] border-ink">
            <Link
              href={`/app/c/${c.id}`}
              className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-5 hover:bg-yellow hover:text-[#0a0a14]"
            >
              <span className="big t2 min-w-0 break-words">{c.name}</span>
              <span className="min-w-0 font-mono text-[16px] break-all">{c.url}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AppPage() {
  return (
    <Suspense fallback={<p className="wrap">Loading your campaigns…</p>}>
      <Campaigns />
    </Suspense>
  );
}
