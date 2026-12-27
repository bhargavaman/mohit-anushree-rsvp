# Mohit and Anushree wedding invitation

This repository holds the static wedding invitation and RSVP site for Mohit Bhargava and Anushree Tayade on 6 and 7 March 2027, with check-out on 8 March 2027 at 10:00 AM. It uses plain HTML, CSS, and JavaScript with no framework, no build step, no external font requests, and no analytics.

## Files

- `index.html` contains the cover, the schedule, the RSVP reply card, the dress code section, the venue map and travel section, the 12-painting gallery album, the footer, the Contents menu, and the lightbox.
- `rsvp/index.html` redirects `/rsvp` to `#rsvp` on `index.html`.
- `styles.css` defines the light and dark palettes and loads four local fonts from `assets/fonts/`: Pinyon Script, Cormorant Garamond, Bebas Neue, and Inter.
- `app.js` binds values from `site.config.js`, flips the three cover playing cards, and saves the light or dark theme choice in `localStorage`. It also runs the Contents menu, RSVP validation and submission, the background clip and gallery album audio, the venue map zoom controls, and the footer scene.
- `site.config.js` stores the editable names, dates, venue address, Google Maps links, contact numbers, dress code notes, Google Drive upload link, RSVP endpoint, and gallery soundtrack choice.
- `apps-script/Code.gs` and `apps-script/SETUP.md` define and explain the Google Apps Script web app that appends RSVP replies to a Google Sheet.
- `_headers` sets HTTP cache headers for Cloudflare Pages.
- `assets/art/` holds 22 WebP paintings.
- `assets/cards/` holds the 3 playing-card fronts, the card back, and `flip.mp3`.
- `assets/music/` holds the looping background clip `bg-mountain.mp3`, 12 Creative Commons instrumental MP3 files, and `assets/music/hits/` with 12 film song MP3 files.
- `CHECKLIST.md` lists the remaining `TODO` items in `site.config.js`.
- `DECISIONS.md` records the layout choices for the footer and the theme toggle.

## Edit the configuration

Open `site.config.js` in a text editor and update each value marked `TODO`. Keep straight double quotes around string values. Everything in `site.config.js` is readable in the browser, so do not add passwords or private keys to it.

The RSVP endpoint in `site.config.js` is wired to a Google Apps Script web app URL. To connect a new Google Sheet, follow `apps-script/SETUP.md`, deploy `apps-script/Code.gs` as a web app with access set to Anyone, and paste the `/exec` URL into `RSVP_ENDPOINT`. If you clear `RSVP_ENDPOINT` or leave a `TODO` value in it, the RSVP form switches to preview mode and does not submit data.

## Preview locally

Open `index.html` directly in Chrome, Safari, Edge, or Firefox. The cover card flip, the Contents menu, the light and dark theme toggle, the lightbox, the venue map zoom controls, and RSVP form validation work over `file://`.

## Music rights

By default, `albumSoundtrack` in `site.config.js` is set to `"hits"`, which plays the 12 film songs in `assets/music/hits/`. The background clip `assets/music/bg-mountain.mp3` is a 30-second loop from The Mountain by Gorillaz. Public hosting rights for those recordings have not been verified. To use the Creative Commons Attribution 4.0 instrumentals instead, set `albumSoundtrack` to `"instrumentals"` in `site.config.js` and remove `assets/music/hits/` before publishing. See `assets/music/CREDITS.md` for the full track list and source links.

## Publish the site

Both `index.html` and `rsvp/index.html` set `<meta name="robots" content="noindex">` so search engines skip them.

### Cloudflare Pages

Connect this repository in Cloudflare Pages with no build command and `/` as the output directory. Cloudflare Pages reads `_headers` and applies those cache rules.

### Netlify Drop

Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drop the repository folder onto the page. Netlify hosts the site at an HTTPS link.

### GitHub Pages

1. Open the repository on GitHub.
2. Go to Settings, then Pages, then Build and deployment.
3. Choose Deploy from a branch, select `main` and the root folder, and click Save.
4. Open the published URL shown on the Pages screen after deployment finishes.
