# Sled: design

Last updated: 17 December 2026

**Approved design:** "12b. Thread, sky" on the [Sled hero concepts canvas](https://claude.ai/artifact/3H7LNCGW7axDUjFMmgJhEe#artboard-ThreadSky). The canvas is private to the owner, so the image is also in `design/thread-sky.jpg`.

## The idea

**Every click leaves a thread.** 408 threads, one for each visitor, twist into a cord that handwrites the word "sled". The cord then unravels. Most threads end. The 25 that stay wind into coils, with one turn for each signup.

The artwork is a chart that tells the truth:

| Place | Thread | Visits (threads) | Signups (turns) |
|---|---|---|---|
| r/webdev | Vermilion | 140 | 14 |
| Discord server A | Saffron | 40 | 6 |
| WhatsApp group | White | 18 | 3 |
| X | Navy | 210 | 2 |
| Total | | 408 | 25 |

X has the thickest bundle and the smallest coil. That is the whole product in one picture. If the numbers change, the artwork must be rendered again to match.

### How we got here

- Ten concepts were drawn. The owner liked Fresh Snow (the trace) and Arrivals (who came from where).
- The name turned out to mean "trace", so every snow and sledge idea was dropped.
- A first mix, Trace, was rejected: its colours, its stacked sections and its reused arrivals board were not artistic enough.
- Thread replaced it, in three colourways. The owner chose Sky.

### Never

- Snow, sledges, mountains, dogs
- The arrivals board, or any split-flap look
- Stacked blocks with hard colour changes. One cord runs through one space.
- Dark glowing SaaS style, gradients behind text, emoji as icons
- Logos of Reddit, Discord, WhatsApp, X or others. Use their names as plain text.

## Colour

| Token | Hex | Use |
|---|---|---|
| `sky` | `#B9D8EA` | Page background |
| `ink` | `#0F2A5C` | All text, buttons |
| `white` | `#FFFFFF` | Button text, threads, panels |
| `vermilion` | `#FF3D1C` | Thread |
| `saffron` | `#FFC21A` | Thread |

- **Thread colours are never used for text.** They are too weak against sky. Always put the place name in ink beside the colour.
- **Colour never carries meaning alone.** Name and number are always there too.
- **Match the render's edge.** The rendered background comes out at about `#B5D3E4`, not `#B9D8EA`. Where the image meets the page, use the render's colour as the page background, or render wider so that no edge shows.

**Extra place colours, proposed and not yet approved.** The dashboard needs more than four. After vermilion, saffron, white and navy, use pink `#F08FB4`, green `#1F7A55`, brown `#7A3B22`, then repeat. Give colours in the order places are first used, and keep a place's colour for the whole campaign.

## Type

**Rethink Sans** from Google Fonts, weights 400, 500, 600 and 700. Fallback: Arial, sans-serif. Load it with `next/font`. The Cyrillic word "след" may use the fallback font. Check that it looks right beside the rest.

| Use | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
| Main headline | 68px | 600 | 1.0 | -0.04em |
| Section headline | 46px | 600 | 1.0 | -0.04em |
| Place name | 20px | 600 | 1.2 | 0 |
| Intro text | 19px | 400 | 1.4 | 0 |
| Body | 18px | 400 | 1.4 | 0 |
| Buttons | 17px | 600 | 1.2 | 0 |
| Navigation, numbers | 16px | 500 | 1.35 | 0 |
| Small note | 14px | 400 | 1.35 | 0 |

Sentence case everywhere. On phones, the main headline is about 44px.

**Buttons:** ink background, white text, 16px by 26px padding, fully rounded. Minimum 44px high. Visible keyboard focus: 3px ink outline with a 3px gap.

## Landing page

One scene, 1280 by 2900 at desktop size. Positions below are in pixels from the top left of that frame.

| Moment | Copy | Position |
|---|---|---|
| Top bar | **sled** wordmark only (the name's meaning is not explained on the site). Links: Log in, Start free | 48px sides, 32 top |
| The cord writes "sled" | (artwork) | Top 60 to 620 |
| Headline | Every click leaves a thread. | 48, 672 |
| Intro | Sled follows each signup back to the exact post it came from. | Under the headline, 390 wide |
| Button | Follow yours | Beside the intro |
| The cord unravels | (artwork) | 820 to 1750 |
| Claim | 408 clicked. 25 held on. | 48, 1400 |
| Explanation | One thread for each visitor, coloured by where they found you. | Under the claim |
| Coils | Place name, then "14 signups from 140 visits" | Under each coil |
| Key | Each signup adds one turn to the coil. | 702, 2400 |
| Ending | Post on r/webdev again. Give X a rest. | 560, 2620 |
| Button | See where yours lead | Under the ending |
| Note | Sample data | 48, 2850 |

**Copy to settle before launch**

- The ending reads like automatic advice, which the MVP does not give. Either add the advice feature first (T9.1) or change the line to something true now, such as "r/webdev brought the most signups. X brought the fewest."
- Remove the Pricing link until there is a pricing page.
- "Sample data" stays for as long as the numbers are made up.

**Still missing from the design:** a "How it works" part with the script tag, a footer with privacy and contact links, and phone and wide-screen layouts. Design these with the owner.

### Other screen sizes

- **Wide screens:** render the scene with more sky on both sides. Do not stretch the image. The cord enters from the left edge and some threads leave on the right, so both must reach the edge of the screen.
- **Phones:** do not shrink the desktop scene. Render a tall version, 390 wide, with the word at the top, one unravelling bundle, and the coils stacked below with their labels.
- All text is real HTML over the artwork, never part of the image.
- Give the image a text description, for example: "A cord of 408 coloured threads handwrites the word sled, then unravels. 25 threads carry on and wind into four coils, one for each community."

## Motion

Built in Blender (`design/thread3d.py`), played as frames on a canvas tied to scroll (`app/thread-scene.tsx`). No GSAP: the page maps scroll to a frame number itself.

1. **Load, about 2.5 seconds.** The cord enters from the left and writes "sled" in one stroke. Headline, text and button are readable from the first moment.
2. **Scroll, 0 to 45%.** The cord runs down and unravels. Threads end one after another.
3. **Scroll, 45 to 85%.** The 25 survivors tighten into four ropes and wind into coils. Each turn lands as the signup number goes up by one.
4. **Scroll, 85 to 100%.** Everything rests. The ending appears.

**How to build it:** animate in Blender, export frames, draw them on a canvas, and tie the frame number to scroll with GSAP ScrollTrigger.

- Show the still image first and load frames behind it.
- Budget: the still image under 400 KB on phones, all frames under 6 MB on desktop and 2.5 MB on phones. Use AVIF or WebP.
- If the visitor has reduced motion turned on, show the still image only.
- Never block or hijack scrolling.
- If frames fail to load, the page must still look finished.

## Dashboard

Not designed yet. It should feel like the same world but calmer. Use these rules for the first version, then review it with the owner.

- Sky background, white panels with 16px corners, ink text. No shadows.
- **The table is the main thing.** Columns: Place, Posts, Visits, Signups. Sorted by signups, then visits.
- Beside each place is a small flat coil in its thread colour, with one turn for each signup, up to 14 turns. Draw it as SVG. Above 14, the number does the talking.
- Signups is the largest number in the row.
- Expanding a place shows its posts: ref, status, visits, signups, and actions for Copy, "I posted it" and Delete.
- **"New post" is always visible.** Type or pick a place, press Enter, and the link is copied. It should take under five seconds, because slow link-making leads people to reuse old links.
- No charts and no advice in the MVP.

| Situation | What to show |
|---|---|
| No campaigns | "Nothing to trace yet." Button: Create your first campaign |
| No links | "Make a link for your first post." With the New post box open |
| Links, no visits | "Waiting for the first visit." With a link to the setup page |
| Visits, no signups | Show the visits, and "No signups yet. Check that your site calls sled.signup()." |
| Copied | The button says "Copied" for two seconds |
| Delete campaign | Say what will be lost, then ask them to type the campaign name |
| Error | Say what happened and what to do next, in plain words |

**Voice:** short, plain, a little dry. Say "signups", not "conversions". Say "place", not "channel" or "source". Never shame the user for posts that did not work.

## Design files

The folder `design/` holds:

- `thread-sky.jpg`: the approved still, 1920 by 4350
- `thread.py` and `path.py`: the Blender scripts that made it

To render again, install Blender's Python package and run the script from inside `design/`. The numbers are size, quality and output file:

```bash
pip install bpy numpy
python thread.py 1.5 28 thread-sky.png sky
```

`path.py` holds the handwriting. `cnt` in `thread.py` holds visits and signups for each place. The render took about four minutes on a two-core machine. The owner can also rebuild or refine the scene in Blender by hand.
