# Mohit and Anushree wedding invitation

This repository holds the static wedding invitation and RSVP site for Mohit Bhargava and Anushree Tayade on 6 and 7 March 2027, with check-out on 8 March 2027 at 10:00 AM. It is an Astro static site built with bun, with no external font requests and no analytics.

## Files

- `src/pages/index.astro` contains the cover, the schedule, the RSVP reply card, the dress code section, the venue map and travel section, the 23-photo gallery album, the footer, the Contents menu, and the lightbox.
- `src/pages/rsvp/index.astro` redirects `/rsvp` to `#rsvp` on the home page.
- `src/styles.css` defines the light and dark palettes and loads four local fonts from `public/assets/fonts/`: Pinyon Script, Cormorant Garamond, Bebas Neue, and Inter.
- `src/scripts/app.js` binds values from `site.config.js`, flips the three cover playing cards, and saves the light or dark theme choice in `localStorage`. It also runs the Contents menu, RSVP validation and submission, the background clip and gallery album audio, the venue map zoom controls, and the footer scene.
- `site.config.js` stores the editable names, dates, venue address, Google Maps links, contact numbers, dress code notes, Google Drive upload link, RSVP endpoint, and gallery soundtrack choice. It is bundled into the site when Astro builds, so re-run the build or dev server after editing it.
- `apps-script/Code.gs` and `apps-script/SETUP.md` define and explain the Google Apps Script web app that appends RSVP replies to a Google Sheet.
- `src/assets/images/album/` holds the 23 photos in the wedding album, optimized by Astro at build time.
- `public/assets/art/` holds the WebP paintings used for the hero, schedule, map, footer, and decorations.
- `public/assets/cards/` holds the 3 playing-card fronts, the card back, and `flip.mp3`.
- `public/assets/music/` holds the looping background clip `bg-mountain.mp3`, 12 Creative Commons instrumental MP3 files, and `public/assets/music/hits/` with 12 film song MP3 files.
- `vercel.json` sets the Astro build and the HTTP cache headers for Vercel.
- `CHECKLIST.md` lists the remaining `TODO` items in `site.config.js`.
- `DECISIONS.md` records the layout choices for the footer and the theme toggle.

## Edit the configuration

Open `site.config.js` in a text editor and update each value marked `TODO`. Keep straight double quotes around string values. Everything in `site.config.js` is readable in the browser, so do not add passwords or private keys to it.

The RSVP endpoint in `site.config.js` is wired to a Google Apps Script web app URL. To connect a new Google Sheet, follow `apps-script/SETUP.md`, deploy `apps-script/Code.gs` as a web app with access set to Anyone, and paste the `/exec` URL into `RSVP_ENDPOINT`. If you clear `RSVP_ENDPOINT` or leave a `TODO` value in it, the RSVP form switches to preview mode and does not submit data.

## Preview locally

Install [bun](https://bun.sh), then run:

```sh
bun install
bun run dev
```

Open the local URL Astro prints (usually `http://localhost:4321/`). Use `bun run build` to build the static site into `dist/` and `bun run preview` to serve that build locally. The cover card flip, the Contents menu, the light and dark theme toggle, the lightbox, the venue map zoom controls, and RSVP form validation all work in the built site.

## Music rights

By default, `albumSoundtrack` in `site.config.js` is set to `"hits"`, which plays the 12 film songs in `public/assets/music/hits/`. The background clip `public/assets/music/bg-mountain.mp3` is a 30-second loop from The Mountain by Gorillaz. Public hosting rights for those recordings have not been verified. To use the Creative Commons Attribution 4.0 instrumentals instead, set `albumSoundtrack` to `"instrumentals"` in `site.config.js` and remove `public/assets/music/hits/` before publishing. See `public/assets/music/CREDITS.md` for the full track list and source links.

## Publish the site

Both `/` and `/rsvp` set `<meta name="robots" content="noindex">` so search engines skip them.

This repository is linked to Vercel. Vercel reads `vercel.json` and builds the site with `bun run build`, serving `dist/`. The same `vercel.json` applies the cache rules for fonts, art, and music that used to live in `_headers`.
