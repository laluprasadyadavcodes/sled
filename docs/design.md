# Sled: design

Last updated: 18 December 2026

**Approved design:** "Which post?". Chosen by the owner on 18 December 2026 from three concepts. It replaces "12b. Thread, sky"; the thread, the cord, the coils and the 3D scene are gone and should not come back.

## The idea

**The question mark in "Which post brought them?" is the same `?` that starts every Sled link.** `?ref=webdev-1` is both the question and the answer. Every screen asks a question or answers one.

Who it must convince: Indie Hackers, Product Hunt and Hacker News first, then angel investors. How Sled is different is shown, not boasted about: the post and not just the site, private places, your own domain.

### Never

- Thread, cord, coils, snow, sledges, stamps, racing
- Logos of Reddit, Discord, WhatsApp, X or others. Use their names as plain text.
- Invented customers, numbers or quotes. Example numbers carry the words "Sample data".
- Claims about what other tools cannot do, unless checked
- Jokes on the setup and dashboard screens

## Colour

The colours come from the web itself: link blue, visited purple, highlighter yellow.

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#FFFFFF` | `#0A0A14` | Page |
| `ink` | `#0A0A14` | `#F5F5FF` | Text |
| `link` | `#1A1AFF` | `#9A9AFF` | Links, signups, the mark |
| `visited` | `#6A1B9A` | `#D79BF2` | Visits |
| `blue` | `#1A1AFF` | same | Field: where links are made, and the ending |
| `yellow` | `#FFE600` | same | The highlighter, and the field behind code |

- **Blue field = make a link. Yellow field = code to copy.** The same on the landing page and in the app.
- Visits are always purple and signups always blue, with a word beside them.
- Text on yellow is always ink or `#1A1AFF`, in both themes.

## Type

**Schibsted Grotesk** for everything, 800 for poster type with -0.055em spacing. **JetBrains Mono** for code and addresses. Sizes are the `t1`, `t2` and `t3` classes in `app/globals.css`. Sentence case everywhere.

## The mark

`components/mark.tsx`. A question mark drawn as one line and a dot. When a question is answered, the line straightens and it becomes `!`. A headline that asks a question ends in the mark, in `link` (`components/question.tsx`). Keep `!` for real answers: the first visit, the first signup, and the button at the end of the landing page.

## Landing page

1. **Opening.** "Which post brought them", then `?ref=webdev-1` types itself and gets highlighted.
2. **Try it.** Type a place, get a link. Same rules as the app (`lib/refs.ts`), nothing saved.
3. **Follow one link.** Pinned while you scroll: the link goes from blue, to visited purple, to highlighted, as one post becomes one signup.
4. **The surprise.** Four places in order of visits, then re-sorted by signups: X falls from first to last.
5. **What is different.** Which site, which community, which post.
6. **What we can't answer,** and what we keep.
7. **Ending.** "So, which post was it?"

**No code before sign up.** The landing, log-in and sign-up pages never show the script or link to it.

## After sign up

Sign up asks for the site as well, so **the next screen is the code**. It asks what the site is built with, then shows each piece inside the file it goes in, with the line to paste in a white "Paste here" box. Below it, "Is it working?" answers itself when the first visit arrives. Then the dashboard.

| Situation | What to show |
|---|---|
| No campaigns | "Nothing to trace yet." Button: Create your first campaign |
| No links | "Make a link for your first post." |
| Links, no signups | "Which post?" and what to check |
| Signups | The best post's ref, highlighted, then `!` |
| Copied | The button says "Copied" for two seconds |
| Delete campaign | Say what will be lost, then ask them to type the campaign name |
| Error | Say what happened and what to do next, in plain words |

**Voice:** short, plain, a little dry. Say "signups", not "conversions". Say "place", not "channel" or "source".

## Motion

- **The dot drop** (`components/theme-toggle.tsx`). Going dark, the dot of the `?` bounces down the headline and opens into the dark page. Going light, the page shrinks into the dot and it jumps home.
- **Scroll** (end of `app/landing.css`). CSS only, tied to the scrollbar. Browsers without scroll timelines show the finished page. Landing page only.
- With reduced motion on, nothing moves on scroll, the theme changes at once, the mark does not morph and nothing types itself.
- Motion never delays reading or blocks a click.

## Easter eggs

The words are in `lib/asides.ts`.

- Arriving with `?ref=something` turns the headline into "Which post brought **you**" with that ref.
- Some refs get a reply (`?ref=mom`), and some places get an opinion in "Try it" (LinkedIn, X, Hacker News).
- A note in the browser console, and "Which page?" for a wrong address.
