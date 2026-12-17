"use client";

// The landing page's 3D scene. design/thread3d.py builds it in Blender and
// renders it as numbered frames. On load the cord writes "sled" by itself.
// After that, scrolling moves through the frames: the cord unravels and the
// survivors wind into coils. All text is real HTML on top of the frames.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import desktopScene from "@/public/art/desktop/scene.json";
import mobileScene from "@/public/art/mobile/scene.json";

type Scene = typeof desktopScene;
type Layout = "desktop" | "mobile";
const SCENES: Record<Layout, Scene & { dir: string }> = {
  desktop: { ...desktopScene, dir: "/art/desktop" },
  mobile: { ...mobileScene, dir: "/art/mobile" },
};
const { word: T_WORD, coil: T_COIL, done: T_DONE } = desktopScene.timing;
const INTRO_MS = 2400;
// On phones the coils sit low in the frame. Near the end, lift the art by this
// share of the screen so the ending text has room below the coils.
const PHONE_LIFT = 0.1;

const src = (dir: string, i: number) => `${dir}/${String(i).padStart(4, "0")}.webp`;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

type Coil = Scene["coils"][number];
type Fit = { x: number; y: number; w: number; h: number; vh: number };

/** The loaded frame closest to `want`, so scrolling never shows a blank. */
function nearestLoadedFrame(frames: HTMLImageElement[], want: number, last: number) {
  for (let distance = 0; distance <= last; distance++) {
    for (const index of [want - distance, want + distance]) {
      const image = frames[index];
      if (image?.complete && image.naturalWidth) return { image, isExact: distance === 0 };
    }
  }
  return null;
}

/**
 * Where a coil's label goes on screen. Normally centred under the coil; beside
 * it instead if it would hit the label of a coil further left.
 */
function coilLabelPlacement(coil: Coil, coils: Coil[], fit: Fit, lifted: number) {
  const wouldCollide = coils.some(
    (other) =>
      other.cx < coil.cx &&
      Math.abs(other.x - coil.x) * fit.w < 150 &&
      Math.abs(other.y - coil.y) * fit.h < 44,
  );
  if (!wouldCollide) {
    return { isBeside: false, style: { left: fit.x + coil.x * fit.w, top: fit.y + coil.y * fit.h - lifted } };
  }
  const radius = (coil.y - coil.cy) * fit.h * 0.75;
  return {
    isBeside: true,
    style: { left: fit.x + coil.cx * fit.w + radius + 6, top: fit.y + coil.cy * fit.h - lifted - 20, maxWidth: 130 },
  };
}

/** Which block of text shows at a point of the story. */
function stageAt(tau: number) {
  if (tau < 0.3) return 0; // the word: headline
  if (tau < 0.7) return 1; // unravelling: 408 clicked
  if (tau < 0.95) return 2; // coils winding
  return 3; // the ending
}

export function ThreadScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const introUntil = useRef(0);
  const drawn = useRef({ i: -1, isExact: false, lift: 0 });
  const lift = useRef(0);
  const introLoaded = useRef(new Set<number>());
  const [layout, setLayout] = useState<Layout>("desktop");
  const [stage, setStage] = useState(0);
  const [turns, setTurns] = useState(0); // 0..1, how far the coils have wound
  const [fit, setFit] = useState<Fit>({ x: 0, y: 0, w: 1, h: 1, vh: 1 });
  const scene = SCENES[layout];
  const last = scene.frames - 1;
  const wordFrame = Math.round(T_WORD * last);

  const draw = useCallback(
    (i: number) => {
      const target = canvas.current;
      const ctx = target?.getContext("2d");
      if (!target || !ctx) return;
      const isAlreadyDrawn =
        drawn.current.i === i && drawn.current.isExact && drawn.current.lift === lift.current;
      if (isAlreadyDrawn) return;
      const found = nearestLoadedFrame(frames.current, i, last);
      if (!found) return;
      drawn.current = { i, isExact: found.isExact, lift: lift.current };
      // Cover-fit the frame, like CSS object-fit: cover.
      const [W, H] = scene.size;
      const scale = Math.max(target.width / W, target.height / H);
      const top = (target.height - H * scale) / 2 - lift.current * target.height;
      ctx.fillStyle = "#b8d8e9"; // the rendered sky, for the strip a lift uncovers
      ctx.fillRect(0, 0, target.width, target.height);
      ctx.drawImage(found.image, (target.width - W * scale) / 2, top, W * scale, H * scale);
    },
    [last, scene.size],
  );

  // Pick the frame set for the screen's shape, and keep the canvas sharp.
  useEffect(() => {
    function resize() {
      const next: Layout = window.innerWidth / window.innerHeight < 0.85 ? "mobile" : "desktop";
      setLayout(next);
      const c = canvas.current;
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(window.innerWidth * dpr);
      c.height = Math.round(window.innerHeight * dpr);
      drawn.current = { i: -1, isExact: false, lift: 0 };
      const [W, H] = SCENES[next].size;
      const vh = window.innerHeight;
      const s = Math.max(window.innerWidth / W, vh / H);
      setFit({ x: (window.innerWidth - W * s) / 2, y: (vh - H * s) / 2, w: W * s, h: H * s, vh });
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Load frames: the ones needed first come first.
  useEffect(() => {
    const list: HTMLImageElement[] = [];
    frames.current = list;
    drawn.current = { i: -1, isExact: false, lift: 0 };
    introLoaded.current = new Set();
    const order = [wordFrame, ...Array.from({ length: last + 1 }, (_, i) => i).filter((i) => i !== wordFrame)];
    let cancelled = false;
    let next = 0;
    function loadOne() {
      if (cancelled || next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = "async";
      img.src = src(scene.dir, i);
      list[i] = img;
      img.onload = img.onerror = () => {
        if (i <= wordFrame) introLoaded.current.add(i);
        if (i === wordFrame && !introUntil.current) draw(wordFrame);
        loadOne();
      };
    }
    for (let k = 0; k < 6; k++) loadOne();
    return () => {
      cancelled = true;
    };
  }, [scene.dir, last, wordFrame, draw]);

  // Scroll drives the story. On first load the word writes itself.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let introStart = 0;
    const phone = window.innerWidth / window.innerHeight < 0.85;
    if (!reduce && window.scrollY < 40) introUntil.current = 1;

    function tauFromScroll() {
      const el = section.current;
      if (!el) return T_WORD;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - window.innerHeight));
      return T_WORD + p * (1 - T_WORD);
    }

    function frame(now: number) {
      let tau = tauFromScroll();
      if (introUntil.current && tau <= T_WORD + 0.002 && introLoaded.current.size <= wordFrame) {
        // Intro frames still loading: leave the still image showing.
        raf = requestAnimationFrame(frame);
        return;
      }
      if (introUntil.current) {
        if (!introStart) introStart = now;
        const k = clamp((now - introStart) / INTRO_MS);
        // Only play the intro while the visitor is still at the top.
        if (k >= 1 || tau > T_WORD + 0.002) introUntil.current = 0;
        else tau = T_WORD * (1 - (1 - k) ** 2.2);
      }
      const shown = reduce ? [T_WORD, 0.5, 1, 1][stageAt(tau)] : tau;
      lift.current = phone ? PHONE_LIFT * clamp((shown - 0.6) / 0.1) : 0;
      draw(Math.round(shown * last));
      setStage(stageAt(tau));
      setTurns(reduce ? (tau >= T_COIL ? 1 : 0) : clamp((tau - T_COIL) / (T_DONE - T_COIL)));
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    // Also update on scroll itself, so the scene follows even where the
    // browser holds back animation frames (background tabs, some webviews).
    const onScroll = () => {
      cancelAnimationFrame(raf);
      frame(performance.now());
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [draw, last, wordFrame]);

  const show = (on: boolean) =>
    `transition-opacity duration-500 ${on ? "opacity-100" : "pointer-events-none opacity-0"}`;
  const wound = (n: number) => Math.round(n * turns);
  const desk = layout === "desktop";

  return (
    <section ref={section} className="relative" style={{ height: desk ? "620vh" : "560vh" }}>
      <div className="sticky top-0 h-dvh w-full overflow-hidden bg-sky">
        {/* Still frame for the first paint and for browsers without JavaScript */}
        <picture>
          <source media="(max-aspect-ratio: 17/20)" srcSet={src(SCENES.mobile.dir, Math.round(T_WORD * (SCENES.mobile.frames - 1)))} />
          <img
            src={src(SCENES.desktop.dir, Math.round(T_WORD * (SCENES.desktop.frames - 1)))}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <canvas
          ref={canvas}
          role="img"
          aria-label="A cord of 408 coloured threads handwrites the word sled, then unravels. 25 threads carry on and wind into four coils, one for each community, with one turn for each signup."
          className="absolute inset-0 h-full w-full"
        />

        <header className="absolute inset-x-0 top-0 flex items-baseline justify-between gap-6 px-5 pt-5 text-[16px] font-medium sm:px-12 sm:pt-8">
          <p className="text-[22px] font-bold tracking-[-0.03em]">sled</p>
          <nav className="flex shrink-0 gap-[30px]">
            <Link href="/login" className="hover:opacity-75">
              Log in
            </Link>
            <Link href="/signup" className="hover:opacity-75">
              Start free
            </Link>
          </nav>
        </header>

        {/* 1. The word */}
        <div className={`absolute inset-x-5 bottom-[9vh] flex max-w-[820px] flex-col items-start gap-5 sm:left-12 ${show(stage === 0)}`}>
          <h1 className="text-[44px] font-semibold leading-none tracking-[-0.04em] sm:text-[68px]">
            Every click leaves a thread.
          </h1>
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
            <p className="max-w-[390px] text-[19px]">
              Sled follows each signup back to the exact post it came from.
            </p>
            <Link href="/signup" className="btn">
              Follow yours
            </Link>
          </div>
          <p className="text-[14px] opacity-70" aria-hidden>
            Scroll
          </p>
        </div>

        {/* 2. Unravelling */}
        <div className={`absolute inset-x-5 bottom-[10vh] max-w-[380px] sm:left-12 ${show(stage === 1)}`}>
          <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em] sm:text-[46px]">
            408 clicked. 25&nbsp;held&nbsp;on.
          </h2>
          <p className="mt-3">One thread for each visitor, coloured by where they found you.</p>
        </div>

        {/* 3. Coils, labelled where they lie in the frame */}
        <div className={show(stage >= 2)}>
          {scene.coils.map((c) => {
            const { isBeside, style } = coilLabelPlacement(c, scene.coils, fit, desk ? 0 : PHONE_LIFT * fit.vh);
            return (
            <div
              key={c.place}
              className={`absolute ${isBeside ? "text-left" : "-translate-x-1/2 text-center"}`}
              style={style}
            >
              <div className="text-[17px] font-semibold leading-tight sm:text-[20px]">{c.place}</div>
              <div className="text-[14px] tabular-nums sm:text-[16px]">
                {wound(c.signups)} signup{wound(c.signups) === 1 ? "" : "s"} from {c.visits} visits
              </div>
            </div>
            );
          })}
          <p className={`absolute max-w-[260px] ${desk ? "top-[18vh] left-12" : "inset-x-5 bottom-[10vh]"} ${show(stage === 2)}`}>
            Each signup adds one turn to the coil.
          </p>
        </div>

        {/* 4. Ending */}
        <div
          className={`absolute flex flex-col items-start gap-6 ${desk ? "top-[15vh] left-12 max-w-[560px]" : "inset-x-5 bottom-[8vh]"} ${show(stage === 3)}`}
        >
          <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em] sm:text-[52px]">
            r/webdev brought the most signups. X brought the fewest.
          </h2>
          <Link href="/signup" className="btn">
            See where yours lead
          </Link>
          <p className="text-[14px]">Sample data</p>
        </div>
      </div>
    </section>
  );
}
