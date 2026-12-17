# Sled

One link for each post. Sled counts the visits and signups that each place (r/webdev, a Discord server, X…) brings to your project.

## Try the whole thing on your computer

You need Node 24 (`brew install node@24`). Every command runs in this folder.

```bash
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
npm install
npm run dev
```

1. **Landing page.** Open http://localhost:3000. The cord writes "sled" by itself. Scroll: it unravels, and 25 threads wind into four coils, one turn per signup.
2. **Sign up.** Click *Start free* and make an account with any email and a password of 8 or more characters. You go straight in: there is no email to confirm.
3. **Make a campaign.** *Create your first campaign*. Name: anything. Project address: `http://localhost:4000` (the demo site in step 5).
4. **Make a link.** Type `r/webdev` and press Enter. You get `http://localhost:4000/?ref=webdev-1`, already copied.
5. **Start the demo site.** It plays the part of your product. Copy the campaign ID from the address bar (`/app/c/<this part>`), then in a second terminal:
   ```bash
   DEMO_CAMPAIGN=<campaign id> npm run demo
   ```
6. **Be a visitor.** Open your link `http://localhost:4000/?ref=webdev-1` and press *Sign up (fake)*. It says "Sled counted it."
7. **See it.** Back on the campaign page, r/webdev shows 1 post, 1 visit and 1 signup. Make more links (try `X`, `Discord`), visit them from a private window, and watch the table sort itself by signups.

Login is the same on the live site: email and password, no extra setup.

## Automated checks

| What | Command |
|---|---|
| Unit tests | `npm test` |
| Database security (D1–D6) | `npm run test:db` |
| Tracking endpoints (I1–I9), needs `npm run dev` running | `npm run test:api` |
| Browser tests, against the running dev server | `E2E_PORT=3000 npm run test:e2e` |
| Types and lint | `npm run typecheck` and `npm run lint` |

## The 3D scene

`design/thread3d.py` builds the scene in Blender: 408 threads, one per visitor, twisted into a cord. The page plays the rendered frames on a canvas tied to scroll. To change it, edit the script, then render again (about 25 minutes for each set on an M1):

```bash
B=/Applications/Blender.app/Contents/MacOS/Blender
$B -b -P design/thread3d.py -- --out design/frames/desktop --size 1600x1000 --frames 144
$B -b -P design/thread3d.py -- --out design/frames/mobile --size 720x1280 --frames 144 --layout mobile
cp design/frames/desktop/* public/art/desktop/ && cp design/frames/mobile/* public/art/mobile/
```

Quick look at one moment (0 = start, 1 = end): add `--still 0.5 --samples 8` and a smaller `--size`. Add `--blend design/thread.blend` to save the scene and open it in Blender.

The numbers in the scene (visits and signups for each place) are in `PLACES` at the top of the script. If they change, render again so the art stays true.
