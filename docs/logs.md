# Sled: logs

The shared memory of this project. Every agent reads this first and writes here last.

## Rules

1. **Before you start:** take the first `todo` task whose needs are all `done` in `phases.md`. Change it to `doing` on the board, with your name and the time.
2. **When you finish:** add an entry at the top of the Log, then update the board.
3. **Then start the next task.** Repeat until you reach an Owner task or get blocked. If one is blocked, take another that is ready.
4. One agent on one task. Never take a task someone else has marked `doing`. If it has had no entry for 24 hours, note that and take it over.
5. Write what really happened. Failed tests and dead ends are useful.
6. Never edit or delete an old entry. Correct it with a new one.
7. **Never write keys, passwords, tokens or anyone's personal details here.**
8. Commit the log together with the code.

Status words: `todo`, `doing`, `blocked`, `done`.

## Board

| Task | Status | Agent | Updated |
|---|---|---|---|
| T0.1 Create accounts (Owner) | done | Owner and Claude | 2026-12-17: public repo `sled` created by Claude at the owner's request |
| T0.2 Create the app | done | Claude | 2026-12-17: pushed to `sled` |
| T0.3 Supabase project and keys (Owner) | done | Owner | 2026-12-17 |
| T0.4 Test tools | done | Claude | 2026-12-17 |
| T0.5 Connect Vercel (Owner) | done | Owner and Claude | 2026-12-17: live at sled-wheat.vercel.app |
| T1.1 Supabase clients | done | Claude | 2026-12-17 |
| T1.2 Database migration | done | Claude | 2026-12-17: run in the SQL editor, D1 to D6 pass |
| T1.3 GitHub login settings (Owner) | done | Claude | 2026-12-17: replaced by email and password, nothing to set up |
| T1.4 Login and protected pages | blocked | Claude | 2026-12-17: built, waits for T1.2 and T1.3 to test |
| T2.1 Campaigns | done | Claude | 2026-12-17: tested with the local test account |
| T2.2 Refs | done | Claude | 2026-12-17 |
| T2.3 New post | done | Claude | 2026-12-17: tested with the local test account |
| T2.4 Posted and delete | done | Claude | 2026-12-17: tested with the local test account |
| T3.1 Tracking endpoints | done | Claude | 2026-12-17: tested with the local test account |
| T3.2 Tracking script | done | Claude | 2026-12-17: tested with the local test account |
| T3.3 Setup page | blocked | Claude | 2026-12-17: built, waits for T1.2 and T1.3 to test |
| T3.4 Demo site | done | Claude | 2026-12-17: tested with the local test account |
| T4.1 Dashboard table | blocked | Claude | 2026-12-17: built, waits for T1.2 and T1.3 to test |
| T4.2 Posts in a place | blocked | Claude | 2026-12-17: built, waits for T1.2 and T1.3 to test |
| T4.3 Empty and error states | blocked | Claude | 2026-12-17: built, waits for T1.2 and T1.3 to test |
| T4.4 Dashboard look | blocked | Claude | 2026-12-17: built, waits for T1.2 and T1.3 to test |
| T4.5 Dashboard review (Owner) | todo | | |
| T5.1 Simple landing page | done | Claude | 2026-12-17: checked at 1280 and 375 wide |
| T5.2 Deploy and live check | todo | | |
| T5.3 Two real links (Owner) | todo | | |
| T6.1 Ask 15 developers (Owner) | todo | | |
| T6.2 Help 10 launches (Owner) | todo | | |
| T6.3 Send notes, ask for $9 (Owner) | todo | | |
| T6.4 Decide the direction (Owner) | todo | | |
| T7.1 Still Sky page | todo | | |
| T7.2 Missing page parts (Owner and agent) | todo | | |
| T7.3 Motion test (Owner and agent) | done | Claude | 2026-12-17: Blender scene, owner to review |
| T7.4 Rough full scroll (Owner and agent) | done | Claude | 2026-12-17: Blender scene, owner to review |
| T7.5 Final render (Owner and agent) | todo | | |
| T7.6 Scroll build | done | Claude | 2026-12-17: Blender scene, owner to review |
| T8.1 Rate limiting | todo | | |
| T8.2 Privacy and help (Owner and agent) | in progress | | Privacy page written, help page still to do |
| T8.3 Alerts, backups, terms | todo | | |
| T8.4 Public launch (Owner) | todo | | |

**Next up:** the owner tries the whole flow locally (README, "Try the whole thing") and reviews the 3D landing page. Then deploy (T5.2).

## Open questions

| # | Question | Who | Needed by |
|---|---|---|---|
| Q1 | Is this a business, a portfolio piece or an open-source project? | Owner | T6.4 |
| Q2 | Which domain will Sled use? | Owner | T5.2 |
| Q3 | Which 3D tool does the owner prefer for the final motion? | Owner | T7.3 |
| Q4 | Change the landing page's last line, or build the advice feature first? | Owner | T5.2 if that line is used, else T7.1 |
| Q5 | Are the extra thread colours for the dashboard approved? | Owner | T4.5 |

## Decisions

Newest first. The newest decision wins over older text in other files.

| Date | Decision | Why |
|---|---|---|
| 2026-12-19 | New accounts use GitHub or Google. Passwords only for older accounts. Email codes are parked on `email-codes-auth` | Owner. Yahoo offers no app password and there is no other sender yet |
| 2026-12-17 | The landing hero is a 3D scene built in Blender (`design/thread3d.py`), rendered as frames and played on a canvas tied to scroll. Replaces the three.js plan | Owner wants real 3D, made in Blender. Frames keep the lighting and shadows that a browser cannot match |
| 2026-12-17 | Email and password login replaces GitHub. Sign up makes the account already confirmed with the secret key, then logs in. The local test-account button is gone | Owner's request. Supabase's built-in email sender only reaches the project's team, so confirmation emails would never arrive. Trade-off: an address is not proven to belong to the person, and there is no password reset yet |
| 2026-12-17 | (Replaced, see above) A local-only "Use the test account" button on the login page | The owner could not test anything while GitHub login was off. It refuses to run in production |
| 2026-12-17 | No "(след), Russian for a trace" line anywhere on the site. The top bar shows the wordmark only | Owner: product sites do not explain their name |
| 2026-12-17 | The landing hero is real-time 3D (three.js) instead of the flat still or Blender frames | Owner wants real 3D. Blender is not on this computer. The still stays as the fallback |
| 2026-12-17 | The repo is public and named `sled`, not `sled-app` | Owner's request. The old `Sled` repo is no longer on the account, so the name was free |
| 2026-12-17 | Build in a new folder `~/Downloads/sled` and a new GitHub repo `sled-app` | Owner's choice. The old Cloudflare build stays untouched in `~/Downloads/tracker` and the old `Sled` repo, and GitHub treats `sled` and `Sled` as the same name |
| 2026-12-17 | Deleting a link hides it and keeps its ref reserved | The old link is still on the web, and reusing the ref would credit the wrong post |
| 2026-12-17 | A signup is credited to the visitor's last valid link, once per campaign | Simple and easy to explain |
| 2026-12-17 | Use Supabase publishable and secret keys | The older keys are being retired |
| 2026-12-17 | Design is "12b. Thread, sky" | Owner's choice from three colourways |
| 2026-12-17 | No snow, sledges or arrivals board | The name means "trace", and the owner rejected the reused board |
| 2026-12-17 | Next.js, Supabase, Vercel, TypeScript | One codebase, no server to manage |
| 2026-12-17 | One link per post, and posts are counted from links | No extra work for the user |
| 2026-12-17 | No time tracking | It needs manual effort and cannot be measured reliably |
| 2026-12-17 | Main numbers: posts, visits, signups for each place | Visits alone point to the wrong place |

## Log

Newest first. Copy the template.

```
### YYYY-MM-DD HH:MM | T0.0 Task name | agent name | done or blocked

**Did:** what was built, in one to three sentences
**Files:** paths added or changed
**Commands:** anything the next agent must also run
**Tests:** test names and real results, including failures
**Decisions:** choices made and why (also add them to the table above)
**Problems:** what went wrong, what fixed it, what is still open
**Next agent should know:** traps, shortcuts, unfinished edges
**Next task:** T0.0
```

### 2026-12-19 | Question headlines use the mark | Claude | done

**Did:** Headlines that ask a question now end in the drawn mark, on log in, sign up, privacy, the campaign list and the 404 page. Links that open something in place no longer show the browser's triangle. The links under the login buttons are evenly spaced.
**Files:** `components/question.tsx`, `app/login/form.tsx`, `app/privacy/page.tsx`, `app/app/page.tsx`, `app/not-found.tsx`, `app/app/c/[id]/delete-campaign.tsx`, `app/globals.css`, `docs/design.md`
**Tests:** typecheck, lint and 60 unit tests pass. Login, sign up, privacy and the campaign list looked at in the browser. Browser tests not run, and the delete campaign link not looked at.

### 2026-12-19 | GitHub and Google login | Claude | done

**Did:** Sign up asks for the site, then continues with GitHub or Google. `/auth/callback` finishes the login, counts Sled's own signup and makes the first campaign. The secret-key sign up that confirmed any email is gone.
**Files:** `app/login/`, `app/auth/callback/route.ts`, `lib/pending-signup.ts`, `lib/validate.ts`, `docs/auth-setup.md`, `e2e/auth.spec.ts`
**Checked:** On localhost with real accounts: GitHub made a new account and campaign, Google logged in to an older account. A new account through Google has not been tried.
**Problems:** Google shows the Supabase address instead of "Sled" until Sled has its own domain. No password reset for older accounts.

### 2026-12-18 22:55 | Landing scroll motion and clearer setup | Claude | done

**Did:** Added CSS scroll animations to the landing page, with a pinned "Follow one link" section in place of the code section. No script is shown before sign up. The setup page now shows where each piece of code goes, for HTML, Next.js, React or Vite, and site builders.
**Files:** `app/trip.tsx`, `app/landing.css`, `app/page.tsx`, `app/app/c/[id]/setup/guide.tsx`, `app/globals.css`, `e2e/home.spec.ts`, `e2e/auth.spec.ts`
**Tests:** typecheck, lint, 54 unit tests and 18 browser tests pass on Node 24.
**Decisions:** No code before sign up (owner). CSS scroll timelines instead of a library: no added JavaScript, and older browsers get the finished page.
**Next agent should know:** `animation-timeline` must come after the `animation` shorthand. Browser tests need Node 22 or newer.

### 2026-12-18 | Redesign: "Which post?" | Claude | done

**Did:** Replaced the whole interface with the concept the owner chose from three. New landing page, sign up, setup, dashboard, dark theme, animations and easter eggs. Removed the thread design: the 3D scene, its rendered frames in `public/art`, the coils and the place colours (all still in git history; the Blender script is still in `design/`).
**Flow change:** Sign up now also asks for the site, makes the first campaign, and opens `/app/c/<id>/setup`, so the code comes right after login. New campaigns open there too. The setup page includes the link maker and watches for the first visit.
**Tests:** `npm test` 54 passed. `npm run test:e2e` 15 passed. Typecheck, lint and `npm run build` pass. Checked by eye at 1440 and 390 wide, light and dark, in Chrome only.
**Decisions:** Open screens refresh every 4 seconds while waiting for a first visit or signup, then every 20, and stop after 20 minutes.
**Next agent should know:** Next.js keeps the previous screen hidden in the page, so browser tests must filter by `visible: true`. Not checked in Safari or Firefox.
**Open:** T8.1 (rate limiting) and T8.2 (privacy page) are still to do and matter before a public launch.

### 2026-12-17 19:50 | Email and password login | Claude | done

**Did:** Removed GitHub login (button, `/auth/callback`) and the local test-account button. Added `/login` and `/signup` with email and password (`app/login/form.tsx`, `app/login/actions.ts`, `checkCredentials` in `lib/validate.ts`). The landing page's sign-up buttons go to `/signup`. The proxy sends signed-in people from `/login` and `/signup` to `/app`. Deleted the two test users made by hand.
**Tests:** `npm test` passes, with new `checkCredentials` cases. `E2E_PORT=3000 npm run test:e2e` 11 passed, with new A4 to A7 in `e2e/auth.spec.ts`. By hand: bad input messages, sign up, signed-in redirect, log out, wrong password, log in.
**Next agent should know:** There is no password reset yet. It needs an email sender (Supabase custom SMTP, such as Resend) before it can work.


### 2026-12-17 19:30 | Landing 3D, migration, local test login | Claude | done

**Did:** Installed Blender 5.3.1. Wrote `design/thread3d.py`: 408 threads (140 vermilion, 40 saffron, 18 white, 210 navy) twist into a cord that handwrites "sled", unravel, and the 25 survivors wind into four coils with 14, 6, 3 and 2 turns. Rendered 144 frames for desktop (1600x1000) and for phones (720x1280) with EEVEE. The landing page (`app/thread-scene.tsx`) writes the word on load in 2.4 seconds, then scroll scrubs the frames. All text is HTML over the canvas. Coil labels count up as the turns land. Ran the migration in the Supabase SQL editor. Added "Use the test account" (local only) to the login page. Fixed the `Date.now()` prerender error on `/app` and `/app/c/[id]` with `await io()` before `getClaims()`. Removed the unused `three` package and the old still.
**Tests:** `npm run test:db` all D checks pass. `npm run test:api` all I checks pass. By hand in the browser: test login, create a campaign pointing at the demo site, make an r/webdev link, visit it from the demo site, fake signup: the dashboard shows 1 post, 1 visit, 1 signup. `npm test` 40 passed. `E2E_PORT=3000 npm run test:e2e` 7 passed, including a new test that the 3D scene draws and follows scroll (fixed a race in `newPost`: it read the previous link before the new one appeared). `next build` passes. Typecheck and lint clean.
**Decisions:** Frames, not real-time 3D: the soft shadows and twisted threads come from Blender. Background is tuned so the render matches `#B9D8EA` exactly, so the canvas meets the page with no edge. Reduced motion shows one still per part, no animation.
**Problems:** Node 20 is too old for supabase-js scripts. Use Node 24 from Homebrew (`/opt/homebrew/opt/node@24/bin`). Next.js allows one `next dev` per folder, so `E2E_PORT=3000` runs the browser tests against a server that is already running.
**Next agent should know:** To change the art, edit `PLACES` or the camera `KEYS` in `design/thread3d.py`, render again (README), and copy frames to `public/art/`. `scene.json` beside the frames holds where each coil lands in the last frame, for the labels.


### 2026-12-17 18:44 | T1.2 to T5.1 built ahead of the database | Claude | blocked

**Did:** The owner asked for every phase up to a live link that can be shared on Discord, stopping only for important things. The database does not exist yet and GitHub login is off, so I built everything that does not need them and wrote the tests that do. T1.2: saved the migration from `architecture.md` unchanged as `supabase/migrations/20261217000000_init.sql`. T1.4: login page, GitHub button, `/auth/callback`, `/auth/signout` (POST only), and `proxy.ts` now sends signed-out visitors from `/app` to `/login`. T2: create and list campaigns, New post box (type or pick a place, Enter, link copied), Copy, "I posted it", delete a link (hidden only), delete a campaign (type its name). T3: `/api/visit` and `/api/signup` with shared checks in `lib/ingest.ts`, `public/sled.js` copied unchanged from `architecture.md`, setup page with copy buttons and the known limits, demo site in `demo/`. T4: table from `place_stats` sorted by signups then visits, coils in thread colours, posts per place, empty, waiting, no-signups, not-found and error states. T5.1: landing page from the approved "Thread, sky" artboard, text in HTML over the still.
**Files:** `app/` (pages above), `components/copy-button.tsx`, `lib/data.ts`, `lib/validate.ts`, `lib/places.ts`, `lib/ingest.ts` and their tests, `public/sled.js`, `public/art/`, `design/thread-sky.jpg`, `demo/`, `scripts/test-db.mjs`, `scripts/test-api.mjs`, `e2e/flow.spec.ts`, `e2e/global-setup.ts`, `e2e/global-teardown.ts`, `playwright.config.ts`, `eslint.config.mjs`, `package.json`
**Commands:** Node 24 first: `export PATH="/opt/homebrew/opt/node@24/bin:$PATH"`. New scripts: `npm run test:db` (D1 to D6), `npm run test:api` (I1 to I9, needs `npm run dev` running), `DEMO_CAMPAIGN=<id> npm run demo` (demo site on port 4000). `npx next typegen` before `npm run typecheck` on a fresh checkout.
**Tests:** `npm test` 40 passed (refs, campaign and place checks, B2, B3, I4 body checks). `npm run typecheck` and `npm run lint` no errors. `npm run build` passed. Landing page seen in the browser at 1280 and 375 wide, no sideways scrolling. **Not run yet:** D1 to D6, I1 to I9, the signed-in browser flow (C1, C2, L1 to L6, S3, E1), A2 and A3 by hand. They need the tables and GitHub login.
**Decisions:** Landing page: removed the Pricing and How it works links (no pages yet), and used the true ending line "r/webdev brought the most signups. X brought the fewest." from `design.md` instead of advice (Q4). The landing artwork is the approved still, copied from the owner's design canvas into `design/thread-sky.jpg`, with WebP copies of 165 KB (desktop) and 62 KB (phone). The phone layout puts text above and below the full still; the tall phone render in `design.md` does not exist yet. Login redirects use the address the browser is on, so local and live both work without `NEXT_PUBLIC_APP_URL`. Browser tests sign in with a throwaway email user made with the secret key, because GitHub login cannot be automated; each run deletes it. Tests run against the one real Supabase project, which has no real users yet. Make a separate test project before launch (`testing.md` rule 4).
**Problems:** Lint warned about unused `e` in `public/sled.js`; turned that rule off for that one file instead of changing the approved script.
**Next agent should know:** The extra dashboard colours (pink, green, brown) are used but not yet approved (Q5). Rate limiting (T8.1) is not built: the endpoints are public. The `<script>` tag on the setup page uses the address the dashboard is open on.
**Next task:** T1.2 and T1.3 (owner), then run all tests.

### 2026-12-17 18:33 | T1.1 Supabase clients | Claude | done

**Did:** Added the three Supabase clients and the session refresh, following Supabase's current Next.js guide (read today) and the Next.js 16 `proxy.ts` docs in `node_modules/next/dist/docs/`. Added `/app` as a small server page that reads the session and shows "Signed in as ..." or "Not signed in".
**Files:** `lib/supabase/client.ts` (browser, publishable key), `lib/supabase/server.ts` (server, cookies), `lib/supabase/proxy.ts` (`updateSession`), `lib/supabase/admin.ts` (secret key, starts with `import "server-only"`), `proxy.ts`, `app/app/page.tsx`, `e2e/session.spec.ts`, `package.json`, `package-lock.json`
**Commands:** Run everything with Node 24: `export PATH="/opt/homebrew/opt/node@24/bin:$PATH"` first.
**Tests:** `npm run typecheck` no errors. `npm run lint` no errors. `npm test` 12 passed. `npm run build` passed and lists `Proxy (Middleware)`. S1: searched all 23 files in `.next/static` for the secret key's value and for `sb_secret_`: neither found. `npm run test:e2e` 2 passed, including the new one: `/app` returns 200 and shows "Not signed in".
**Dependencies added:** `@supabase/supabase-js` 2.120.1 and `@supabase/ssr` 0.12.7 (Supabase's official clients), `server-only` 0.0.1 (makes the build fail if a browser file imports `admin.ts`).
**Decisions:** `proxy.ts` only refreshes the session for now; the redirect to `/login` comes with T1.4. Its matcher skips `sled.js`, `/api/visit` and `/api/signup`, since visitors on other sites have no Sled session. `/app` reads the session inside `<Suspense>`, because `cacheComponents` is on and reading cookies outside a boundary blocks prerendering.
**Problems:** `@supabase/supabase-js` 2.120 needs Node 22 or newer; this computer defaults to Node 20.18.3. Everything above ran on Node 24.24.0 (already installed by Homebrew). Open: make Node 24 the default (Node 20 is out of support). Vercel picks its own Node version; check it is 22 or newer before T5.2.
**Next agent should know:** The signed-in half of "a server page can read the session" can only be seen after login exists (T1.3, T1.4); A2 will cover it. The publishable key is not in the browser files yet either, because no browser code uses `client.ts` yet, so S1 should be run again once it does. Use `getClaims()` on the server, never `getSession()`. Keep `lib/supabase/proxy.ts` exactly as it is: code between `createServerClient` and `getClaims()` can sign users out at random.
**Next task:** T1.2. T1.3 (Owner) is ready too.

### 2026-12-17 18:55 | Vercel cleanup | Claude | done

**Did:** Deleted the extra Vercel projects `sled-nic` and `sled-nicq` at the owner's request. Only `sled` (sled-wheat.vercel.app) remains, so each push builds once.
**Tests:** The Vercel project list shows only `sled`. `https://sled-wheat.vercel.app/` still returns 200.
**Next task:** T1.1

### 2026-12-17 18:40 | T0.5 Connect Vercel | Owner and Claude | done

**Did:** The owner imported the `sled` repo into Vercel (project `sled`, Next.js preset) and added `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (secret marked sensitive), for Production and Preview. Clicking Deploy in the dashboard asked for an email code that never arrived, so Claude pushed an empty commit and the Git connection built it.
**Tests:** `https://sled-wheat.vercel.app/` returns 200 with the starter page.
**Problems:** Retries during import created two extra projects, `sled-nic` and `sled-nicq`, also linked to the repo, so every push builds three times. Delete them once the owner agrees. The Vercel account email is an Apple private relay address that did not deliver the code; the owner should fix forwarding before anything else needs an email code.
**Next agent should know:** `NEXT_PUBLIC_APP_URL` is not set on Vercel yet. Set it to `https://sled-wheat.vercel.app` before T1.4 (login redirects) or T5.2. Deploys come from pushes to `main`; no dashboard click is needed.
**Next task:** T1.1

### 2026-12-17 18:10 | T0.3 Supabase project and keys | Owner, checked by Claude | done

**Did:** The owner created the Supabase project `Sled` and filled in `.env.local`. Claude checked the file without printing values: 4 lines, all four names set, URL and key prefixes right, no spaces or quotes. Supabase answered 200 to the publishable key (`/auth/v1/settings`) and to the secret key (`/auth/v1/admin/users`). `.env.local` is ignored by git.
**Problems:** The first paste of the secret key was the hidden, dotted version from the dashboard. Copying with the copy button in a normal browser fixed it. The copy button may not reach the clipboard from inside the Claude browser panel.
**Next agent should know:** Never print `.env.local`. To check it, print names and lengths only.
**Next task:** T1.1

### 2026-12-17 17:45 | T0.1 and T0.2 push | Claude | done

**Did:** Created the public GitHub repo `sled` with `gh` at the owner's request and pushed `main`. Checked first that no `.env` file is tracked and no key appears in the history (S2, by hand).
**Commands:** `gh repo create sled --public --source . --push`
**Tests:** S2 by hand: no key found in tracked files or history.
**Next task:** T0.3 (Owner)

### 2026-12-17 17:30 | T2.2 Refs | Claude | done

**Did:** Wrote `lib/refs.ts`: `refBase` (place to base), `nextRef` (next number, counting deleted links), `addRefToUrl` (uses the `URL` class), and `createRef` (retries up to five times when a ref is already taken). Added 12 tests.
**Files:** `lib/refs.ts`, `lib/refs.test.ts`. Removed `lib/smoke.test.ts` from T0.4, since real tests now cover Vitest.
**Commands:** `npm test`
**Tests:** `npm test` 12 passed, including R1 to R6. `npm run test:e2e` 1 passed. `npm run typecheck` and `npm run lint` no errors.
**Decisions:** `createRef` takes an `insert(ref)` function that returns `"ok"` or `"taken"`, so it does not depend on Supabase. T2.3 must pass one that maps the database's unique-violation error (Postgres code `23505`) to `"taken"`.
**Problems:** R6 is tested against an in-memory stand-in for the `unique (campaign_id, ref)` rule, not a real database. Check it again against Supabase in T2.3.
**Next agent should know:** Following the documented rule exactly, accented letters are dropped, not converted: `Ünïcode  & friends!` becomes `n-code-friends-1`. It passes R3. If the owner wants `unicode-friends-1`, add `.normalize("NFKD")` and strip accents first, and update `architecture.md`.
**Next task:** T0.3 (Owner). Nothing else for an agent is ready until it is done.

### 2026-12-17 17:20 | T0.4 Test tools | Claude | done

**Did:** Added Vitest and Playwright, the `test`, `test:e2e` and `typecheck` scripts (`lint` came with the app), and one simple passing test for each tool.
**Files:** `package.json`, `package-lock.json`, `vitest.config.mts`, `playwright.config.ts`, `e2e/home.spec.ts`, `lib/smoke.test.ts`, `.gitignore`
**Commands:** `npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run lint`
**Tests:** `npm test` 1 passed. `npm run test:e2e` 1 passed (home page returns 200 and shows a heading). `npm run typecheck` no errors. `npm run lint` no errors.
**Dependencies added:** `vitest` 4.1.12 (unit tests), `@playwright/test` 1.66.0 (browser tests). No React Testing Library or jsdom yet: nothing needs them, add them with the first component test.
**Decisions:** Vitest 4, not 5, because Vitest 5 needs Node 22.12 or newer and this computer has Node 20.18.3. Playwright uses the installed Google Chrome (`channel: "chrome"`), so no browser download was needed. Playwright starts its own dev server on port 3100. The `@` alias is set in `vitest.config.mts` by hand, so `vite-tsconfig-paths` was not needed.
**Problems:** `npm install` warns that ESLint 10 parts want Node 20.19 or newer. Everything ran anyway. Open: the owner should move to Node 24 (Node 20 support has ended). After that, Vitest 5 can be used.
**Next agent should know:** `npm test` runs once and exits (`vitest run`). Use `npx vitest` to watch.
**Next task:** T2.2 (T0.3 waits for the owner)

### 2026-12-17 17:10 | T0.2 Create the app | Claude | blocked

**Did:** Created the Next.js app with TypeScript, Tailwind, ESLint and the App Router (no `src/` folder, import alias `@/*`). Moved the six docs into `docs/` and made an empty `design/` folder. The starter page loads.
**Files:** everything from `create-next-app`, `docs/*.md` (moved from `~/Downloads/tracker`), `design/.gitkeep`
**Commands:** `npx create-next-app@16.5.3 sled --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --no-react-compiler --no-agent-feedback --yes`
**Versions:** Next.js 16.5.3, React 19.3.1, Tailwind 4.3.3 (through `@tailwindcss/turbopack`), TypeScript 5, ESLint 10, Node 20.18.3, npm 10.8.2
**Tests:** `npx next dev -p 3123`, then `GET /` returned 200 with the starter page. Run by hand, no automated test yet.
**Decisions:** Kept the folder layout from `architecture.md` (no `src/`).
**Problems:** Not pushed, because the `sled-app` repo does not exist yet. That is the only open check, so the task is `blocked` and not `done`.
**Next agent should know:** `create-next-app` turned on `cacheComponents` and `partialPrefetching` in `next.config.ts` by default. Read `node_modules/next/dist/docs/` before using a Next.js API, as `AGENTS.md` says. Node 20.18.3 is older than ESLint 10 and Vitest 5 want (20.19 or newer); see the T0.4 entry. The design files (`thread-sky.jpg`, `thread.py`, `path.py`) are not on this computer yet; the owner will add them to `design/`.
**Next task:** T0.4

### 2026-12-17 16:40 | Planning and design | Claude | done

**Did:** Researched the problem and the market, set the MVP scope, designed the landing page and wrote these six files. No app code exists yet.

**Original sketch** (`sled.excalidraw`): Sled leads to a landing page and to Create Campaign, with Name, Date and For, and platforms Discord, Reddit and others by name. A dashboard for each link shows campaign name, views and clicks, exact links, other metrics, delete individual subsets and delete the whole campaign. *Date* and *For* were left out of the MVP. The creation date is stored automatically.

**Research**

- A test reported in December 2026 found that Google Analytics 4 credited all 112 visits from public X posts, gave no source for about 26% of Reddit visits, and never credited Slack. About 250 to 300 volunteers took part. [Search Engine Journal](https://searchenginejournal.com/dark-traffic-test-ga4-claude-slack-vimeo/601568)
- An earlier SparkToro test found that every visit from Discord, Slack and WhatsApp appeared as "direct". [SparkToro](https://sparktoro.com/blog/new-research-dark-social-falsely-attributes-significant-percentages-of-web-traffic-as-direct)
- So the claim "Google Analytics does not show where traffic comes from" is only partly true. Do not use it in marketing. Say that chat apps and private communities are hard to see.
- One founder reported that 30 Reddit visitors brought in $78 while 100 from X brought in nothing. [Indie Hackers](https://www.indiehackers.com/post/i-tracked-which-marketing-channels-actually-make-money-vs-just-send-traffic-the-results-surprised-me-37dca1db41)
- Existing tools: Dub (strong link tool), DataFast (ties channels to revenue), Reddimon (almost the same idea, $0 a month in self-reported revenue), ScoutVibe and LaunchKit. Tagging links by hand with UTM tags is free.
- **Main risk:** people clearly have this problem, but there is little evidence that they will pay to solve it. No solid survey of solo developers was found. Phase 6 exists to find out.

**Tests:** The SQL in `architecture.md` ran in PGlite, a Postgres build, with stand-ins for Supabase login. Ownership rules, duplicate handling, totals and deletion behaved as described. The tracking script passed four cases in a simulated browser. Neither has been tested on a real Supabase project or in a real browser.

**Next agent should know:** The owner is a strong designer and new to coding. Explain steps plainly. Phone layout, dashboard design and motion do not exist yet.

**Next task:** T0.1
