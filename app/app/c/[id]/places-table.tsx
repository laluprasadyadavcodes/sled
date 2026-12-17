"use client";

import { Fragment, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import type { LinkRow } from "@/lib/data";
import { deleteLink, markPosted } from "../../actions";
import { Coil } from "./coil";

export type PlaceView = {
  place_key: string;
  place: string;
  posts: number;
  visits: number;
  signups: number;
  colour: { name: string; hex: string };
  links: (LinkRow & { url: string })[];
};

const n = (v: number) => v.toLocaleString("en");

export function PlacesTable({ places }: { places: PlaceView[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="panel overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Places, sorted by signups</caption>
        <thead>
          <tr className="border-b border-ink/15 text-[14px]">
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">Place</th>
            <th scope="col" className="px-3 py-3 text-right font-medium">Posts</th>
            <th scope="col" className="px-3 py-3 text-right font-medium">Visits</th>
            <th scope="col" className="px-4 py-3 text-right font-medium sm:px-6">Signups</th>
          </tr>
        </thead>
        <tbody>
          {places.map((p) => {
            const isOpen = open === p.place_key;
            const panelId = `posts-${p.place_key.replace(/[^a-z0-9]+/g, "-")}`;
            return (
              <Fragment key={p.place_key}>
                <tr className="border-b border-ink/10 last:border-0">
                  <th scope="row" className="px-4 py-3 font-normal sm:px-6">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : p.place_key)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex min-h-11 cursor-pointer items-center gap-3 text-left"
                    >
                      <Coil turns={p.signups} colour={p.colour.hex} />
                      <span className="text-[20px] leading-tight font-semibold break-all">
                        {p.place}
                      </span>
                      <span aria-hidden="true" className="text-[14px]">
                        {isOpen ? "▲" : "▼"}
                      </span>
                      <span className="sr-only">{isOpen ? "Hide posts" : "Show posts"}</span>
                    </button>
                  </th>
                  <td className="px-3 py-3 text-right text-[16px] font-medium tabular-nums">{n(p.posts)}</td>
                  <td className="px-3 py-3 text-right text-[16px] font-medium tabular-nums">{n(p.visits)}</td>
                  <td className="px-4 py-3 text-right text-[28px] font-semibold tabular-nums sm:px-6">
                    {n(p.signups)}
                  </td>
                </tr>
                {isOpen && (
                  <tr id={panelId} className="border-b border-ink/10 bg-sky/25">
                    <td colSpan={4} className="px-4 py-4 sm:px-6">
                      <PostList links={p.links} />
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PostList({ links }: { links: PlaceView["links"] }) {
  if (links.length === 0) return <p className="text-[16px]">No posts here.</p>;
  return (
    <ul className="flex flex-col gap-3" aria-label="Posts">
      {links.map((l) => (
        <li key={l.id} className="flex flex-col gap-3 rounded-xl bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="font-semibold">{l.ref}</p>
            <p className="text-[14px]">
              {l.posted_at ? "Posted" : "Not posted"} · {n(l.visits)} visits · {n(l.signups)} signups
            </p>
            <p className="text-[14px] break-all opacity-80">{l.url}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={l.url} />
            {!l.posted_at && (
              <form action={markPosted.bind(null, l.id)}>
                <button type="submit" className="btn-quiet">I posted it</button>
              </form>
            )}
            <form
              action={deleteLink.bind(null, l.id)}
              onSubmit={(e) => {
                if (!confirm(`Delete ${l.ref}? Its visits stop counting, and the link stops working for Sled.`)) {
                  e.preventDefault();
                }
              }}
            >
              <button type="submit" className="btn-quiet">Delete</button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
