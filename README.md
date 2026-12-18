# Sled

One link for each post. Sled counts the visits and signups that each place (r/webdev, a Discord server, X…) brings to your project.

## Try the whole thing on your computer

You need Node 24 (`brew install node@24`). Every command runs in this folder.

```bash
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
npm install
npm run dev
```

1. **Landing page.** Open http://localhost:3000. Add `?ref=hackernews-1` to the address and the headline changes. Press *Dark* to drop the dot.
2. **Sign up.** Click *Start free*. Site: `localhost:4000` (the demo site in step 5), with any email and a password of 8 or more characters. There is no email to confirm.
3. **Your code.** The script and the signup line are on the next screen. The demo site already has them.
4. **Make a link.** Type `r/webdev` and press Enter. You get `http://localhost:4000/?ref=webdev-1`, already copied.
5. **Start the demo site.** It plays the part of your product. Copy the campaign ID from the address bar (`/app/c/<this part>/setup`), then in a second terminal:
   ```bash
   DEMO_CAMPAIGN=<campaign id> npm run demo
   ```
6. **Be a visitor.** Open your link `http://localhost:4000/?ref=webdev-1` and press *Sign up (fake)*. It says "Sled counted it."
7. **See it.** *Is it working?* on the setup page turns into *It works!* On your dashboard, r/webdev shows 1 post, 1 visit and 1 signup. Make more links (try `X`, `Discord`), visit them from a private window, and watch the table sort itself by signups.

Login is the same on the live site: email and password, no extra setup.

## Automated checks

| What | Command |
|---|---|
| Unit tests | `npm test` |
| Database security (D1–D6) | `npm run test:db` |
| Tracking endpoints (I1–I9), needs `npm run dev` running | `npm run test:api` |
| Browser tests, against the running dev server | `E2E_PORT=3000 npm run test:e2e` |
| Types and lint | `npm run typecheck` and `npm run lint` |

## The design

The idea, colours, motion and easter eggs are in `docs/design.md`.
