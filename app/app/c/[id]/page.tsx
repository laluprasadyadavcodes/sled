import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Live } from "@/components/live";
import { Mark } from "@/components/mark";
import { getCampaign, getDashboard } from "@/lib/data";
import { sortPlaces } from "@/lib/places";
import { addRefToUrl } from "@/lib/refs";
import { DeleteCampaign } from "./delete-campaign";
import { NewPost } from "./new-post";
import { PlacesTable, type PlaceView } from "./places-table";

async function Dashboard({ params }: PageProps<"/app/c/[id]">) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();

  const { places, links } = await getDashboard(id);
  const rows: PlaceView[] = sortPlaces(places).map((p) => ({
    ...p,
    links: links
      .filter((l) => l.place_key === p.place_key)
      .map((l) => ({ ...l, url: addRefToUrl(campaign.url, l.ref) })),
  }));
  const placeNames = [...new Set(rows.map((r) => r.place))];
  const totalVisits = rows.reduce((s, r) => s + r.visits, 0);
  // The answer to "which post?": most signups, then most visits.
  const best = [...links].sort((a, b) => b.signups - a.signups || b.visits - a.visits)[0];
  const isAnswered = !!best && best.signups > 0;
  const setupHref = `/app/c/${id}/setup`;

  return (
    <>
      <div className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pb-6">
        <h1 className="t3 min-w-0 font-bold break-words">{campaign.name}</h1>
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-8">
          <span className="min-w-0 font-mono text-[16px] break-all">{campaign.url}</span>
          <Link href={setupHref} className="act">
            Setup code
          </Link>
        </p>
      </div>

      <NewPost campaignId={id} places={placeNames} />

      <div className="wrap pt-[7vh]">
        {links.length === 0 ? (
          <p className="big t2">Make a link for your first post.</p>
        ) : (
          <>
            <Live every={isAnswered ? 20 : 4} />
            <h2 className="big t1 break-words">
              {isAnswered ? <span className="hl">{best.ref}</span> : "Which post"}
              <span className="text-link">
                <Mark answered={isAnswered} once={`signup_${id}`} />
              </span>
            </h2>
            {isAnswered && (
              <p className="mt-5 text-[20px]">
                Your best post so far, with {best.signups.toLocaleString("en")}{" "}
                {best.signups === 1 ? "signup" : "signups"}.
              </p>
            )}
            {totalVisits === 0 && (
              <p className="mt-5 max-w-[40em] text-[20px]">
                Waiting for the first visit. If you have posted a link and clicked it, check that the
                script is on your site: <Link href={setupHref} className="act">open the setup page</Link>.
              </p>
            )}
            {totalVisits > 0 && !isAnswered && (
              <p className="mt-5 max-w-[40em] text-[20px]">
                No signups yet. Check that your site calls <code>sled.signup()</code> after someone
                signs up. <Link href={setupHref} className="act">See how</Link>
              </p>
            )}
            <PlacesTable places={rows} />
            <p className="mt-5 max-w-[44em] text-[16px]">
              A post counts once you press &ldquo;I posted it&rdquo; or its first visit arrives. Each
              visitor counts once per link.
            </p>
          </>
        )}

        <div className="mt-24">
          <DeleteCampaign id={id} name={campaign.name} />
        </div>
      </div>
    </>
  );
}

export default function CampaignPage(props: PageProps<"/app/c/[id]">) {
  return (
    <Suspense fallback={<p className="wrap">Loading the dashboard…</p>}>
      <Dashboard {...props} />
    </Suspense>
  );
}
