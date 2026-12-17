# Sled: phases

Last updated: 17 December 2026

Work from top to bottom. Status lives on the board in `logs.md`, not here. Test names such as A2 refer to `testing.md`.

**Who:** *Agent* tasks can be done by any coding agent. *Owner* tasks need a person, for accounts, taste or real conversations. The agent prepares exact steps for those.

**Weekend target:** Phases 0 to 5. By the end you have posted two real links and can see visits and signups for each place.

If time runs short, cut the styling, then cut login and use a single fixed user on your own machine only. **Never cut signup tracking.** Without it, Sled is only a click counter.

## Phase 0: Set up

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T0.1** Create accounts: GitHub, Supabase, Vercel. Create an empty GitHub repo called `sled` | Owner | None | All three open, and the repo exists |
| **T0.2** Create the Next.js app with TypeScript, Tailwind and App Router. Put these six files in `docs/` and the design files in `design/` | Agent | T0.1 | `npm run dev` shows a page, the first commit is pushed, versions are logged |
| **T0.3** Create a Supabase project. Copy the URL, publishable key and secret key into `.env.local` | Owner | T0.2 | The agent confirms the names are set, without printing values |
| **T0.4** Add the test tools: Vitest and Playwright. Add the commands `test`, `test:e2e`, `typecheck` and `lint` | Agent | T0.2 | All run, with one simple passing test each for Vitest and Playwright |
| **T0.5** Connect the repo to Vercel and add the environment variables | Owner | T0.3 | The live address loads |

## Phase 1: Database and login

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T1.1** Add the Supabase clients, `proxy.ts` and the secret-key client, from current official docs | Agent | T0.3 | A server page can read the session. The secret key is not in the browser code (S1) |
| **T1.2** Run the migration from `architecture.md` on the real project | Agent | T1.1 | D1 to D6 pass |
| **T1.3** Turn on GitHub login. The agent writes the steps: create the GitHub OAuth app, paste the callback address, add redirect addresses for local and live | Owner | T1.1 | GitHub is enabled in Supabase |
| **T1.4** Build login, logout and the callback. Protect everything under `/app` | Agent | T1.2, T1.3 | A1 to A3 pass |

## Phase 2: Campaigns and links

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T2.1** Create and list campaigns | Agent | T1.4 | C1, C2 and S3 pass |
| **T2.2** Write `lib/refs.ts`: place to ref, and adding a ref to a URL | Agent | T0.4 | R1 to R6 pass |
| **T2.3** New post: type or pick a place, create the link, copy it | Agent | T2.1, T2.2 | L1 to L3 pass, and it takes under five seconds by hand |
| **T2.4** "I posted it", delete a link, delete a campaign | Agent | T2.3 | L4 to L6 pass |

## Phase 3: Tracking

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T3.1** Build `/api/visit` and `/api/signup` with shared checks | Agent | T1.2 | I1 to I9 pass |
| **T3.2** Add `public/sled.js` from `architecture.md`, with its tests | Agent | T3.1 | J1 to J6 pass |
| **T3.3** Setup page: script tag and signup code with copy buttons, in beginner-friendly words | Agent | T2.1, T3.2 | Someone can follow it without help |
| **T3.4** Build a small demo site in `demo/`, served from another port, with a fake signup button | Agent | T3.2 | E1 passes from a different origin |

## Phase 4: Dashboard

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T4.1** Table from `place_stats`, sorted by signups | Agent | T2.3, T3.1 | B1 to B3 pass |
| **T4.2** Expand a place to see its posts | Agent | T4.1 | B4 passes |
| **T4.3** Empty, waiting and error states from `design.md` | Agent | T4.1 | Each state has been seen on screen |
| **T4.4** Apply the look: colours, type, coils, phone layout | Agent | T4.3 | V1 to V4 pass, and screenshots are ready |
| **T4.5** Review the dashboard | Owner | T4.4 | Approved, or changes written in `logs.md` |

## Phase 5: First real launch

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T5.1** Simple landing page: one screen with the still artwork, headline, intro and login button | Agent | T1.4 | V1 to V4 pass |
| **T5.2** Deploy, set live login addresses, run the full live check | Agent | T4.4, T5.1, T0.5 | G1 to G5 and S2 pass |
| **T5.3** Put Sled on one of your own projects and post two real links | Owner | T5.2 | Visits appear for both places |

## Phase 6: Find out if anyone needs it

**Do this before spending weeks on the landing page.** The problem is real, but nobody has yet shown that developers will pay for it.

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T6.1** Ask 15 developers who launched recently. Questions are in `testing.md` | Owner | None, start any time | 15 answers are logged |
| **T6.2** Help 10 developers who are about to launch use Sled | Owner | T5.3 | 10 campaigns have real visits |
| **T6.3** After a week, send each a short "stop this, do more of that" note. Ask for $9 to do it again for their next launch | Owner | T6.2 | Replies and payments are logged |
| **T6.4** Decide: business, open-source project, or portfolio piece | Owner | T6.1, T6.3 | The decision is in `logs.md` |

## Phase 7: The award-level landing page

Worth doing for any answer to T6.4, since it also works as a portfolio piece.

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T7.1** Build the still Sky page at desktop size, with real text over the artwork | Agent | T5.1 | It matches the approved design side by side |
| **T7.2** Design the missing parts: How it works, footer, phone, wide screen | Owner and agent | T7.1 | Owner approves |
| **T7.3** Motion test: only the cord writing "sled" | Owner and agent | T7.1 | Owner approves the feel. Stop here if it is not special |
| **T7.4** Rough grey version of the whole scroll | Owner and agent | T7.3 | Timing approved |
| **T7.5** Final render and export of frames, desktop and phone | Owner and agent | T7.2, T7.4 | Frames meet the size limits in `design.md` |
| **T7.6** Build the scroll with the reduced-motion version | Agent | T7.5 | V1 to V7 pass |

## Phase 8: Public launch

| Task | Who | Needs | Done when |
|---|---|---|---|
| **T8.1** Rate limiting on the two public endpoints | Agent | T5.2 | I10 passes |
| **T8.2** Privacy page, contact address, honest help page with known limits | Owner and agent | T5.2 | Published |
| **T8.3** Error alerts, database backup plan, check hosting terms | Agent | T5.2 | Logged |
| **T8.4** Launch, with a Sled link for each post | Owner | T6.4, T7.6, T8.1 to T8.3 | Posted, with results logged a week later |

## Later, only if users ask

- **T9.1** Gentle advice such as "post again" or "too early to say". Rules to start from: one post and no signups is too early; eight posts and no signups suggests stopping; one post with many signups is worth repeating
- **T9.2** Share a finished campaign as its own thread artwork
- **T9.3** Create links from the terminal
- **T9.4** "Where did you hear about us?" to catch untracked visitors
- **T9.5** Anonymous benchmarks across communities. Needs many users and clear consent
- **T9.6** Payments
