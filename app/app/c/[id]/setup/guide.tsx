"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

type Spot = { where: string; before: string; after: string; indent: string };
type Kit = { name: string; script: Spot; signup: Spot; isTyped?: boolean; isPage?: boolean };

const IN_FORM = "In your sign-up form, on the line after the account is created";

const headSpot = (where: string): Spot => ({
  where,
  before: "<head>\n  <title>Your site</title>",
  after: "</head>",
  indent: "  ",
});

const reactFormSpot = (where: string, goTo: string): Spot => ({
  where,
  before:
    "async function onSubmit() {\n  const { error } = await createAccount(email, password);\n  if (error) return setError(error);",
  after: `  ${goTo}("/welcome");\n}`,
  indent: "  ",
});

// The lines around the paste are examples of what people already have.
const KITS: Kit[] = [
  {
    name: "HTML",
    script: headSpot("In the <head> of every page, such as index.html"),
    signup: {
      where: IN_FORM,
      before:
        'form.addEventListener("submit", async (event) => {\n  event.preventDefault();\n  const response = await fetch("/signup", { … });\n  if (!response.ok) return showError();',
      after: '  location.href = "/welcome";\n});',
      indent: "  ",
    },
  },
  {
    name: "Next.js",
    isTyped: true,
    script: {
      where: "In app/layout.tsx, inside <head>. Add a <head> if there isn’t one",
      before: '<html lang="en">\n  <head>',
      after: "  </head>\n  <body>{children}</body>\n</html>",
      indent: "    ",
    },
    signup: reactFormSpot(`${IN_FORM}. It must be a "use client" file`, "router.push"),
  },
  {
    name: "React or Vite",
    isTyped: true,
    script: headSpot("In index.html, inside <head>"),
    signup: reactFormSpot(IN_FORM, "navigate"),
  },
  {
    name: "Site builder",
    isPage: true,
    script: {
      where: "In your site settings, in the box for custom code in the <head>",
      before: "Site settings → Custom code → Head",
      after: "",
      indent: "",
    },
    signup: {
      where: "On the page people see right after they sign up, in its custom code box",
      before: "Your “Thanks for signing up” page → Custom code",
      after: "",
      indent: "",
    },
  },
];

const CALL = "if (window.sled) await window.sled.signup();";
// For a page rather than a form: waits for the page, because sled.js loads last.
const CALL_ON_PAGE =
  '<script>\n  window.addEventListener("load", function () {\n    if (window.sled) window.sled.signup();\n  });\n</script>';

function Paste({ step, title, spot, code, label, children }: {
  step: number;
  title: string;
  spot: Spot;
  code: string;
  label: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="yellow p-[clamp(18px,2.4vw,40px)]">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 flex-[1_1_420px]">
          <h2 className="big t3">
            {step}. {title}
          </h2>
          <p className="mt-3 text-[20px] font-semibold">{spot.where}.</p>
        </div>
        <CopyButton text={code} label={label} className="btn" />
      </div>
      <div className="code mt-6">
        <pre className="paste-around">{spot.before}</pre>
        <div className="paste-here" style={{ marginLeft: `${spot.indent.length}ch` }}>
          <span className="paste-tag">Paste here</span>
          <pre>{code}</pre>
        </div>
        {spot.after && <pre className="paste-around">{spot.after}</pre>}
      </div>
      {children && <div className="mt-6 max-w-[46em] space-y-2">{children}</div>}
    </section>
  );
}

/** Both pieces of code, each shown inside the file it belongs in. */
export function PasteGuide({ scriptTag }: { scriptTag: string }) {
  const [kit, setKit] = useState(KITS[0]);

  return (
    <>
      <fieldset className="kits">
        <legend>What is your site built with?</legend>
        {KITS.map((k) => (
          <label key={k.name}>
            <input type="radio" name="kit" checked={k === kit} onChange={() => setKit(k)} />
            <span>{k.name}</span>
          </label>
        ))}
      </fieldset>
      <div className="mt-6 flex flex-col gap-3">
        <Paste step={1} title="Count visits" spot={kit.script} code={scriptTag} label="Copy script">
          <p>
            Under 2 KB.{" "}
            <a href="/sled.js" className="link">
              Read it before you paste it
            </a>
            .
          </p>
        </Paste>
        <Paste
          step={2}
          title="Count signups"
          spot={kit.signup}
          code={kit.isPage ? CALL_ON_PAGE : CALL}
          label="Copy signup code"
        >
          <p>
            Put it where a <b>new account</b> is made, not where people log in. It runs in the
            browser, not on your server.
          </p>
          {!kit.isPage && (
            <details>
              <summary>Signing up with Google, or your server sends people to a new page?</summary>
              <p className="mt-2">
                Put this on the first page that only new accounts see. Opening it twice still counts
                one signup.
              </p>
              <pre className="code mt-3">{CALL_ON_PAGE}</pre>
              <CopyButton text={CALL_ON_PAGE} label="Copy code for a page" className="act mt-2 text-inherit" />
            </details>
          )}
          {kit.isTyped && (
            <p>
              If TypeScript doesn&rsquo;t know <code>window.sled</code>, write{" "}
              <code>(window as any).sled</code> in both places.
            </p>
          )}
        </Paste>
      </div>
    </>
  );
}
