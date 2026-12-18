"use client";

import { InlineScript } from "./inline-script";

// Switching the theme drops the dot of the nearest question mark. It bounces
// down the headline and opens into the dark page. Switching back, the dark
// page shrinks into the dot and the dot jumps home.
const KEY = "sled_theme";
const GRAVITY = 3400; // px per second squared

/** Runs before the first paint, so the page never flashes the wrong theme. */
export function ThemeScript() {
  return (
    <InlineScript
      html={`(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")})()`}
    />
  );
}

type Point = { x: number; y: number };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The largest question-mark dot on screen. */
function visibleDot() {
  let best: SVGCircleElement | null = null;
  let size = 0;
  for (const dot of document.querySelectorAll<SVGCircleElement>("[data-dot]")) {
    const r = dot.getBoundingClientRect();
    const isOnScreen = r.top > 0 && r.bottom < innerHeight && r.left >= 0 && r.right <= innerWidth;
    if (isOnScreen && r.width > size) {
      best = dot;
      size = r.width;
    }
  }
  return best;
}

function makeBall(dot: SVGCircleElement) {
  const r = dot.getBoundingClientRect();
  const ball = document.createElement("div");
  ball.className = "ball";
  ball.style.width = ball.style.height = `${r.width}px`;
  ball.style.color = getComputedStyle(dot).color;
  document.body.append(ball);
  const home = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const move = (p: Point) => {
    ball.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
  };
  move(home);
  return { ball, home, move, radius: r.width / 2 };
}

/** Calls `step` with seconds passed until it returns false. */
function animate(step: (dt: number, total: number) => boolean) {
  return new Promise<void>((done) => {
    let last = 0;
    let total = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0;
      last = now;
      total += dt;
      if (step(dt, total)) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  });
}

/** Up over the headline, then down it line by line. Returns where it lands. */
async function bounce(from: Point, radius: number, move: (p: Point) => void) {
  const ledges = [...document.querySelectorAll("[data-ledge]")]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.bottom > 0 && r.top < innerHeight)
    .map((r) => ({ left: r.left, right: r.right, y: r.top + r.height * 0.16 }))
    .filter((l) => l.y < from.y)
    .sort((a, b) => a.y - b.y);
  const floor = innerHeight - radius - 28;
  const p = { ...from };
  const peak = ledges.length ? Math.max(radius, ledges[0].y - radius - 60) : from.y - 30;
  let vy = -Math.sqrt(2 * GRAVITY * Math.max(10, from.y - peak));
  const vx = Math.min(innerWidth * 0.2, 260);
  let next = 0;
  await animate((dt, total) => {
    const before = p.y;
    vy += GRAVITY * dt;
    p.y += vy * dt;
    p.x = Math.min(innerWidth - radius - 16, p.x + vx * dt);
    const ledge = ledges[next];
    if (vy > 0 && ledge && before + radius <= ledge.y && p.y + radius > ledge.y) {
      next++;
      if (p.x > ledge.left && p.x < ledge.right) {
        p.y = ledge.y - radius;
        vy *= -0.42;
      }
    }
    if (p.y > floor) p.y = floor;
    move(p);
    return p.y < floor && total < 2.4;
  });
  return p;
}

async function jumpHome(from: Point, home: Point, move: (p: Point) => void) {
  const height = Math.max(60, from.y - home.y + 60);
  await animate((_, total) => {
    const t = Math.min(1, total / 0.6);
    const arc = 4 * t * (1 - t) * height * 0.35;
    move({ x: from.x + (home.x - from.x) * t, y: from.y + (home.y - from.y) * t - arc });
    return t < 1;
  });
}

let isBusy = false;

async function toggle() {
  if (isBusy) return;
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => {
    root.dataset.theme = next;
  };
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage blocked: the theme still changes for this visit.
  }
  const dot = visibleDot();
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isStill || !dot || !document.startViewTransition) return apply();

  isBusy = true;
  const { ball, home, move, radius } = makeBall(dot);
  dot.style.visibility = "hidden";
  try {
    const at = next === "dark" ? await bounce(home, radius, move) : { x: innerWidth / 2, y: innerHeight - radius - 28 };
    const far = Math.hypot(Math.max(at.x, innerWidth - at.x), Math.max(at.y, innerHeight - at.y));
    const small = `circle(${radius}px at ${at.x}px ${at.y}px)`;
    const full = `circle(${far}px at ${at.x}px ${at.y}px)`;
    root.dataset.turning = next;
    if (next === "light") ball.style.visibility = "hidden";
    const transition = document.startViewTransition(() => {
      apply();
      if (next === "dark") {
        ball.remove();
        dot.style.visibility = "";
      } else {
        ball.style.color = getComputedStyle(dot).color;
        move(at);
        ball.style.visibility = "";
      }
    });
    await transition.ready;
    root.animate(
      { clipPath: next === "dark" ? [small, full] : [full, small] },
      {
        duration: 620,
        easing: next === "dark" ? "cubic-bezier(.6,0,.3,1)" : "cubic-bezier(.5,0,.2,1)",
        fill: "forwards",
        pseudoElement: next === "dark" ? "::view-transition-new(root)" : "::view-transition-old(root)",
      },
    );
    await Promise.race([transition.finished, wait(1500)]);
    if (next === "light") await jumpHome(at, home, move);
  } catch {
    apply();
  } finally {
    ball.remove();
    dot.style.visibility = "";
    delete root.dataset.turning;
    isBusy = false;
  }
}

export function ThemeToggle() {
  return (
    <button type="button" className="nav-link" onClick={toggle}>
      <span className="when-light">Dark</span>
      <span className="when-dark">Light</span>
      <span className="sr-only"> theme</span>
    </button>
  );
}
