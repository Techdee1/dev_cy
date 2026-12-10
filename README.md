# Dev Cy

One-page portfolio for Dev Cy, short-form editor for crypto, trading and Web3.
Vite + vanilla TypeScript, hand-written CSS, GSAP for motion, Three.js for the mug.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build

```bash
npm run build      # type-checks, then builds to dist/
npm run preview    # serve dist/ locally, the way it will run in production
```

## Deploy (Vercel)

Import the repo in Vercel. `vercel.json` already sets the framework (Vite), the build
command, the `dist` output folder and long cache headers for hashed assets. Every push to
`main` deploys.

**Before going live**, replace the placeholder domain `https://devcy.vercel.app` in
`index.html` (canonical URL and both `og:image` / `twitter:image` tags) with the real one.
Link previews on X and Telegram need that absolute URL to show the share image.

## Where to edit things

| What | File |
|---|---|
| Switches: betting work, GMGN referral row, Telegram/X/Discord handles | `src/config.ts` |
| Clips (views, subject, note, X link, featured or "more cuts") | `src/data/clips.ts` |
| Client list (name, optional metadata on the right) | `src/data/clients.ts` |
| Hero caption lines in the phone | `src/captions.ts` |
| Process steps and the turnaround note | `index.html`, the `V3 PROCESS` section |
| Copy everywhere else | `index.html` |
| Colours, fonts, spacing | `src/styles/tokens.css` |

### Common changes

- **Hide or show the gambling work:** set `SHOW_BETTING_WORK` in `src/config.ts`. Kickwin,
  the gaming platform launch and MitchJonez disappear from Work, Kickwin and MitchJonez
  from Clients, and everything renumbers.
- **Add a client:** add `{ name: '...' }` to `src/data/clients.ts`, with an optional
  `meta` (e.g. `'12 clips'`) for the mono note on the right.
- **Show the "Trade on GMGN" row:** set `SHOW_GMGN_REF = true`.
- **Add a clip:** add an entry to `clips` in `src/data/clips.ts`. Set `featured: true` to put
  it in the main list, otherwise it goes behind "Show N more". If the post's video is square
  set `aspect: '1:1'` (default is 16:9); that reserves the right space so the page doesn't
  jump when the X embed loads.
- **Update view counts:** edit `views`, and the "View counts as of" line in `index.html`.

Clips and config are rendered into the HTML at build time (see `vite.config.ts`), so the
content works without JavaScript and doesn't shift when scripts load. In dev, the server
restarts itself when those files change.

## How it's put together

```
index.html            page markup; Work chapters and the GMGN row are injected at build
vite.config.ts        build-time rendering + inlines the CSS into the HTML
src/main.ts           entry: wires every module
src/motion.ts         GSAP, reduced-motion handling, hero intro, headline reveals;
                      Lenis (mouse/trackpad only) and ScrollTrigger load on demand
src/timecode.ts       the scroll timecode and the per-chapter timecodes
src/captions.ts       the hero phone's caption loop
src/embeds.ts         X embeds: lazy, with our own fallback card
src/work.ts           "Show N more"
src/process.ts        the timeline playhead (pinned on desktop), loaded after page load
src/contact.ts        Discord copy button; decides 3D mug vs static image
src/mug/scene.ts      Three.js mug, its own chunk, only fetched near Contact
src/render/*.ts       build-time HTML for Work, Clients and the GMGN row
src/styles/           tokens, base, one file per section
public/               fonts, avatar, og.png, mug-fallback.svg, robots.txt
assets-src/           original avatar (not deployed)
```

### Behaviour worth knowing

- **X embeds** start as our own card (title, note, views, "Watch on X"). `widgets.js` only
  loads after the visitor first scrolls or taps, and each post loads as it nears the screen.
  If X is blocked or down, the card stays and the page is fine.
- **Reduced motion** (OS setting): no smooth scroll, no pinning, static captions, notes drawn
  instantly, static mug, nothing from Three.js downloaded.
- **The mug** is 3D only when WebGL works, motion is allowed and the device isn't a small
  phone with 4 or fewer CPU cores. Otherwise `public/mug-fallback.svg` shows.
- **Red is a marker colour** with a budget of six on the page: REC dot, the DEV|CY cut, the
  "actually finish" underline, the 250K+ circle, the hook arrow in Work, the Process
  playhead. Keep new details ink or fur.

## Open items

- Clients without metadata (Reinbow, Clipur.com, Vyro, Clipify, Lumina, Clipping Agency):
  add clip counts or top views in `src/data/clients.ts` if you want them shown.
- Turnaround "24 to 48 hours" in Process: confirm with Dev Cy (marked `TODO` in `index.html`).
- Real domain: see Deploy.
