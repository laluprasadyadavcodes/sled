"use client";

import { Fragment, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import type { LinkRow } from "@/lib/data";
import { deleteLink, markPosted } from "../../actions";

export type PlaceView = {
  place_key: string;
  place: string;
  posts: number;
  visits: number;
  signups: number;
  links: (LinkRow & { url: string })[];
};

const n = (v: number) => v.toLocaleString("en");

export function PlacesTable({ places }: { places: PlaceView[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <table className="places mt-10">
      <caption className="sr-only">Places, sorted by signups</caption>
      <thead>
        <tr>
          <th scope="col">Place</th>
          <th scope="col">posts</th>
          <th scope="col" className="text-visited">visited</th>
          <th scope="col" className="text-link">signed up</th>
        </tr>
      </thead>
      <tbody>
        {places.map((p, i) => {
          const isOpen = open === p.place_key;
          const panelId = `posts-${p.place_key.replace(/[^a-z0-9]+/g, "-")}`;
          return (
            <Fragment key={p.place_key}>
              <tr>
                <th scope="row">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : p.place_key)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span className="big">{p.place}</span>
                    <span className="places-more">{isOpen ? "Hide posts" : "Show posts"}</span>
                  </button>
                </th>
                <td className="big">{n(p.posts)}</td>
                <td className="big text-visited">{n(p.visits)}</td>
                <td className="big text-link">
                  <span className={i === 0 && p.signups > 0 ? "hl" : ""}>{n(p.signups)}</span>
                </td>
              </tr>
              {isOpen && (
                <tr id={panelId}>
                  <td colSpan={4} className="places-posts">
                    <PostList links={p.links} />
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}

function PostList({ links }: { links: PlaceView["links"] }) {
  if (links.length === 0) return <p>No posts here.</p>;
  return (
    <ul aria-label="Posts">
      {links.map((l) => (
        <li key={l.id}>
          <div className="min-w-0">
            <p className="t3 font-bold">{l.ref}</p>
            <p className="mt-2">
              {l.posted_at ? "Posted" : "Not posted"}, {n(l.visits)} {l.visits === 1 ? "visit" : "visits"},{" "}
              {n(l.signups)} {l.signups === 1 ? "signup" : "signups"}
            </p>
            <p className="font-mono text-[15px] break-all">{l.url}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-7">
            <CopyButton text={l.url} />
            {!l.posted_at && (
              <form action={markPosted.bind(null, l.id)}>
                <button type="submit" className="act">I posted it</button>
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
              <button type="submit" className="act">Delete</button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
