import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCampaign, getDashboard } from "@/lib/data";
import { assignColours, sortPlaces } from "@/lib/places";
import { addRefToUrl } from "@/lib/refs";
import { DeleteCampaign } from "./delete-campaign";
import { NewPost } from "./new-post";
import { PlacesTable, type PlaceView } from "./places-table";

async function Dashboard({ params }: PageProps<"/app/c/[id]">) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();

  const { places, links } = await getDashboard(id);
  const colours = assignColours(links.map((l) => l.place_key));
  const rows: PlaceView[] = sortPlaces(places).map((p) => ({
    ...p,
    colour: colours.get(p.place_key) ?? { name: "navy", hex: "#0F2A5C" },
    links: links
      .filter((l) => l.place_key === p.place_key)
      .map((l) => ({ ...l, url: addRefToUrl(campaign.url, l.ref) })),
  }));
  const placeNames = [...new Set(rows.map((r) => r.place))];
  const totalVisits = rows.reduce((s, r) => s + r.visits, 0);
  const totalSignups = rows.reduce((s, r) => s + r.signups, 0);
  const setupHref = `/app/c/${id}/setup`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em] break-words">
            {campaign.name}
          </h1>
          <p className="mt-2 text-[16px] break-all">{campaign.url}</p>
        </div>
        <Link href={setupHref} className="btn-quiet">
          Setup: script and signup code
        </Link>
      </div>

      <NewPost campaignId={id} places={placeNames} />

      {links.length === 0 ? (
        <p className="text-[20px] font-semibold">Make a link for your first post.</p>
      ) : (
        <>
          {totalVisits === 0 && (
            <p className="panel p-5">
              Waiting for the first visit. If you have posted a link and clicked it, check that the
              script is on your site: <Link href={setupHref} className="underline">open the setup page</Link>.
            </p>
          )}
          {totalVisits > 0 && totalSignups === 0 && (
            <p className="panel p-5">
              No signups yet. Check that your site calls <code>sled.signup()</code> after someone
              signs up. <Link href={setupHref} className="underline">See how</Link>.
            </p>
          )}
          <PlacesTable places={rows} />
          <p className="text-[14px]">
            A post counts once you press &ldquo;I posted it&rdquo; or its first visit arrives. Each
            visitor counts once per link.
          </p>
        </>
      )}

      <div className="mt-6">
        <DeleteCampaign id={id} name={campaign.name} />
      </div>
    </>
  );
}

export default function CampaignPage(props: PageProps<"/app/c/[id]">) {
  return (
    <Suspense fallback={<p>Loading the dashboard…</p>}>
      <Dashboard {...props} />
    </Suspense>
  );
}
