import Link from "next/link";

// Landing page (T5.1): the approved still "Thread, sky" with real text over it.
// Positions come from the 1280 x 2900 frame in docs/design.md and are turned
// into percentages, so the scene scales with the screen without stretching.

const W = 1280;
const H = 2900;
const x = (px: number) => `${(px / W) * 100}%`;
const y = (px: number) => `${(px / H) * 100}%`;
const fs = (px: number) => `${(px / W) * 100}cqw`;

const ALT =
  "A cord of 408 coloured threads handwrites the word sled, then unravels. 25 threads carry on and wind into four coils, one for each community.";

const COILS = [
  { place: "r/webdev", signups: 14, visits: 140, left: 68, top: 2606, width: 240 },
  { place: "Discord server A", signups: 6, visits: 40, left: 702, top: 2312, width: 200 },
  { place: "WhatsApp group", signups: 3, visits: 18, left: 932, top: 2166, width: 196 },
  { place: "X", signups: 2, visits: 210, left: 1040, top: 2512, width: 200 },
];

const HEADLINE = "Every click leaves a thread.";
const INTRO = "Sled follows each signup back to the exact post it came from.";
const ENDING = "r/webdev brought the most signups. X brought the fewest.";

function TopBar({ className = "" }: { className?: string }) {
  return (
    <header className={`flex items-baseline justify-between gap-6 font-medium ${className}`}>
      <p>
        <strong className="font-bold">sled</strong> (след), Russian for a trace
      </p>
      <nav className="flex shrink-0 gap-[30px]">
        <Link href="/login" className="hover:opacity-75">
          Log in
        </Link>
        <Link href="/login" className="hover:opacity-75">
          Start free
        </Link>
      </nav>
    </header>
  );
}

function Desktop() {
  return (
    <div className="hidden bg-sky-render lg:block">
      <div
        className="relative mx-auto w-full max-w-[1280px] overflow-hidden [container-type:inline-size]"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the art is pre-sized WebP */}
          <img
            src="/art/thread-sky.webp"
            alt={ALT}
            width={W}
            height={H}
            fetchPriority="high"
          className="absolute inset-0 block h-full w-full"
        />

        <div className="absolute" style={{ left: x(48), right: x(48), top: y(32), fontSize: fs(16) }}>
          <TopBar />
        </div>

        <div className="absolute flex flex-col items-start" style={{ left: x(48), top: y(672), width: x(800), gap: fs(22) }}>
          <h1 className="font-semibold leading-none tracking-[-0.04em]" style={{ fontSize: fs(68) }}>
            {HEADLINE}
          </h1>
          <div className="flex items-center" style={{ gap: fs(32) }}>
            <p style={{ width: fs(390), fontSize: fs(19), lineHeight: 1.4 }}>{INTRO}</p>
            <Link href="/login" className="btn" style={{ fontSize: fs(17) }}>
              Follow yours
            </Link>
          </div>
        </div>

        <div className="absolute" style={{ left: x(48), top: y(1400), width: x(330) }}>
          <h2 className="font-semibold leading-none tracking-[-0.04em]" style={{ fontSize: fs(46) }}>
            408 clicked. 25&nbsp;held on.
          </h2>
          <p style={{ marginTop: fs(14), width: fs(250), fontSize: fs(18), lineHeight: 1.4 }}>
            One thread for each visitor, coloured by where they found you.
          </p>
        </div>

        {COILS.map((c) => (
          <div key={c.place} className="absolute" style={{ left: x(c.left), top: y(c.top), width: x(c.width) }}>
            <div className="font-semibold" style={{ fontSize: fs(20) }}>{c.place}</div>
            <div style={{ fontSize: fs(16), lineHeight: 1.35 }}>
              {c.signups} signups from {c.visits} visits
            </div>
          </div>
        ))}

        <p className="absolute" style={{ left: x(702), top: y(2400), width: x(220), fontSize: fs(18), lineHeight: 1.4 }}>
          Each signup adds one turn to the coil.
        </p>

        <div className="absolute flex flex-col items-start" style={{ left: x(560), top: y(2620), width: x(672), gap: fs(26) }}>
          <h2 className="font-semibold leading-none tracking-[-0.04em]" style={{ fontSize: fs(52) }}>
            {ENDING}
          </h2>
          <Link href="/login" className="btn" style={{ fontSize: fs(17) }}>
            See where yours lead
          </Link>
        </div>

        <p className="absolute" style={{ left: x(48), top: y(2850), fontSize: fs(14) }}>
          Sample data
        </p>
      </div>
    </div>
  );
}

// Phones and tablets: the same story in order, text above and below the art.
function Mobile() {
  return (
    <div className="flex flex-col gap-8 bg-sky-render px-5 pt-6 pb-10 sm:px-8 lg:hidden">
      <TopBar className="text-[15px]" />
      <div className="flex flex-col items-start gap-5">
        <h1 className="text-[44px] font-semibold leading-none tracking-[-0.04em] sm:text-[56px]">
          {HEADLINE}
        </h1>
        <p className="max-w-[390px] text-[19px]">{INTRO}</p>
        <Link href="/login" className="btn">
          Follow yours
        </Link>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- the art is pre-sized WebP */}
      <img
        src="/art/thread-sky-640.webp"
        srcSet="/art/thread-sky-640.webp 640w, /art/thread-sky.webp 1280w"
        sizes="(max-width: 1023px) 100vw, 1280px"
        alt={ALT}
        width={W}
        height={H}
        className="mx-auto h-auto w-full max-w-[560px]"
      />
      <div>
        <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em]">408 clicked. 25&nbsp;held on.</h2>
        <p className="mt-3">One thread for each visitor, coloured by where they found you. Each signup adds one turn to the coil.</p>
      </div>
      <ul className="grid grid-cols-2 gap-4">
        {COILS.map((c) => (
          <li key={c.place}>
            <div className="text-[20px] font-semibold">{c.place}</div>
            <div className="text-[16px]">
              {c.signups} signups from {c.visits} visits
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-start gap-5">
        <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em]">{ENDING}</h2>
        <Link href="/login" className="btn">
          See where yours lead
        </Link>
      </div>
      <p className="text-[14px]">Sample data</p>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <Desktop />
      <Mobile />
    </main>
  );
}
