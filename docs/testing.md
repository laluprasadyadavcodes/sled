# Sled: testing

Last updated: 17 December 2026

## Rules

1. Run the tests named in your task, then run all automated tests before you mark it done.
2. Write real results in `logs.md`. "Not run" is an acceptable answer. A false "passed" is not.
3. When you fix a bug, first add a test that fails because of it.
4. Never test against real users' data. Use a separate Supabase project, or the local one, for automated tests.
5. Never weaken or skip a test to get past it. If the test is wrong, explain why in the log.

| Kind | Tool | Command |
|---|---|---|
| Small pieces and endpoints | Vitest | `npm test` |
| Whole flows in a browser | Playwright | `npm run test:e2e` |
| Types and code style | TypeScript, ESLint | `npm run typecheck`, `npm run lint` |
| Build | Next.js | `npm run build` |

## Database (D)

Use two users, Asha and Ben.

| ID | Check | Expected |
|---|---|---|
| D1 | Ben reads, changes or deletes Asha's campaign, link, visits or signups | Nothing returned, nothing changed |
| D2 | Ben adds a link to Asha's campaign | Refused |
| D3 | Ben reads `place_stats` | Only his own rows |
| D4 | Someone not signed in, using the publishable key, reads any table or the view | Refused |
| D5 | A signed-in user adds a visit or signup directly | Refused |
| D6 | `r/webdev` and ` R/WebDev` have 3 visits and 2 signups between them | One row: 2 posts, 3 visits, 2 signups. Totals are not multiplied |

## Login (A)

| ID | Check | Expected |
|---|---|---|
| A1 | Open `/app` when signed out | Sent to login |
| A2 | Log in, refresh, close and reopen the browser | Still signed in |
| A3 | Log out, then press Back | No private data appears after a refresh |

| A4 | Sign up with a bad site address | A message, and nothing leaves for GitHub or Google |
| A5 | Sign up with a site and Google | Leaves for Google, remembers the site, comes back to the setup page |
| A6 | Log in with GitHub | Leaves for GitHub, comes back to `/app` |
| A7 | Log in to an older account with a wrong password, then the right one | "Wrong email or password.", then into `/app` |
| A8 | Press Cancel at GitHub or Google | Back on `/login` with a message |

Test A2 by hand, and the way back from GitHub and Google (`auth-setup.md`, step 4). The rest of A4 to A8 is in `e2e/auth.spec.ts`.

## Campaigns (C) and links (L)

| ID | Check | Expected |
|---|---|---|
| C1 | Create a campaign with a name and `https://myapp.com` | Appears in the list |
| C2 | Empty name, `myapp`, `javascript:alert(1)` | Clear message, nothing saved |
| L1 | New post for `r/webdev`, twice | `webdev-1`, then `webdev-2` |
| L2 | Copy a link | The clipboard holds the full, working address |
| L3 | Place name `<img src=x onerror=alert(1)>` | Shown as plain text |
| L4 | Press "I posted it" | Counted as a post |
| L5 | Delete a link, then make a new one for the same place | The old ref is not reused, and visits to the old link are ignored |
| L6 | Delete a campaign | Needs the name typed. All its data is gone |

## Refs (R)

| ID | Input | Expected |
|---|---|---|
| R1 | `r/webdev` | `webdev-1` |
| R2 | `Discord server A` | `discord-server-a-1` |
| R3 | `Ünïcode  & friends!` | Only `a-z`, `0-9` and single dashes |
| R4 | `日本語` | `post-1` |
| R5 | Add to `https://myapp.com/start?plan=pro#top` | `https://myapp.com/start?plan=pro&ref=webdev-1#top` |
| R6 | Two links for one place created at the same moment | Both saved, with different refs |

## Tracking endpoints (I)

| ID | Check | Expected |
|---|---|---|
| I1 | Valid visit | `ok: true`, one row |
| I2 | Same visitor and link again | `ok: true`, still one row |
| I3 | Unknown ref, deleted link, or ref from another campaign | `ok: false`, no row |
| I4 | Broken JSON, wrong types, body over 1 KB | `400`, no crash |
| I5 | First visit to a link that is "Not posted" | It becomes "Posted" |
| I6 | Signup after a visit | `ok: true`, credited to that link |
| I7 | Signup with no visit | `ok: false`, no row |
| I8 | Same visitor signs up twice | One row |
| I9 | Call from another site, including an error response | The browser can read the answer. `OPTIONS` works |
| I10 | Many rapid calls from one client (Phase 8) | Slowed or refused, while normal visitors still work |

## Tracking script (J)

| ID | Check | Expected |
|---|---|---|
| J1 | Open `/?ref=webdev-1`, then call `signup()` at once | The visit is sent first, then the signup |
| J2 | Open the link, return the next day with no `ref`, sign up | Credited to `webdev-1` |
| J3 | Open with `?ref=producthunt`, which Sled does not know | Ignored. An earlier saved ref stays |
| J4 | Open with no `ref` and never had one | Nothing sent, nothing stored |
| J5 | Storage is blocked, or Sled is offline | No error on the page, and the site works normally |
| J6 | `signup()` runs just before the page changes | The signup still arrives |

J1 to J4 already pass in a simulated browser. Run all six in a real one.

## Dashboard (B)

| ID | Check | Expected |
|---|---|---|
| B1 | Add the sample numbers below | The table matches exactly |
| B2 | Order | r/webdev, Discord server A, WhatsApp group, X |
| B3 | Two places with equal signups | More visits comes first |
| B4 | Expand a place | Its posts add up to the row's totals |

**Sample numbers.** These match the artwork: 408 visits, 25 signups.

| Place | Posts | Visits | Signups |
|---|---|---|---|
| r/webdev | 1 | 140 | 14 |
| Discord server A | 2 | 40 | 6 |
| WhatsApp group | 1 | 18 | 3 |
| X | 8 | 210 | 2 |

## Whole flow (E)

**E1. The test that matters most.** The demo site runs on a different address from Sled.

1. Log in and create a campaign for the demo site.
2. Make one link for `r/webdev` and one for `X`.
3. Open each link in its own fresh browser session.
4. Press the fake signup button only in the `r/webdev` session.
5. Open the dashboard.

Expected: r/webdev has 1 visit and 1 signup, X has 1 visit and 0 signups, and r/webdev is first.

## Security (S)

| ID | Check | Expected |
|---|---|---|
| S1 | Build, then search the browser files in `.next/static` for the secret key and for `sb_secret_` | Not found |
| S2 | Search the repo and its history for keys | Not found, and `.env.local` is ignored |
| S3 | Change the campaign ID in the address bar to someone else's | "Not found" page |

## Look and access (V)

| ID | Check | Expected |
|---|---|---|
| V1 | Widths 360, 768, 1280, 1920 | No sideways scrolling, nothing cut off or overlapping |
| V2 | Keyboard only | Every action works, and focus is always visible |
| V3 | Text contrast | At least 4.5 to 1, or 3 to 1 for large text |
| V4 | Screen reader on the dashboard | Table headings and buttons make sense when read aloud |
| V5 | Reduced motion turned on | The still version, with all content |
| V6 | Landing page on a mid-range phone and slow 4G | Headline readable in under 2.5 seconds, smooth scroll |
| V7 | Block the animation frames | The page still looks finished |

Check in Chrome, Safari and Firefox, and on one real iPhone and one real Android phone. Also open a tracked link from **inside** the Discord, WhatsApp, Reddit and X apps, because their built-in browsers behave differently.

## Live check after every deploy (G)

| ID | Check |
|---|---|
| G1 | Landing page and login work on the live address |
| G2 | Create a campaign and a link |
| G3 | Open the link on a phone, from a real chat app |
| G4 | Trigger one signup and see it on the dashboard |
| G5 | Paste a link in Discord and WhatsApp without opening it. Wait for the preview. No visit is counted |

Delete the test campaign afterwards.

## Is the idea right? (Phase 6)

Working code does not prove that anyone needs it.

**Ask 15 developers who launched recently.** Let them talk, and do not pitch.

1. Where did you post, and which place brought the most signups?
2. How do you know?
3. What did you do differently afterwards?

| Result | Meaning |
|---|---|
| 8 or more are guessing **and** kept posting in the wrong places | A problem worth solving |
| Most shrug, or already know | Nice to have. Treat it as a portfolio or open-source project |
| 3 or more of the 10 launches pay $9 for another | Keep building it as a business |
| They like it but will not pay | Still a good portfolio or open-source project |

Log the answers in `logs.md` without names or contact details.
