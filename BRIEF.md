# Brief: wedding invitation + RSVP website for Mohit & Anushree

You are building a small, artistic, mobile-first wedding website. Work ONLY inside this folder (`rsvp-site`). There is no shell: create files directly with the file tools. Do not fetch anything from the internet and do not use any CDN, framework or build step. Plain HTML, CSS and JavaScript only, so the folder can be dropped on any static host.

## What the site is
One link that holds every guest detail, shared on WhatsApp. It continues the look of our invitation film: illustrated, warm, hand-painted, elegant, a little playful. It is NOT a template look. The reference the user liked is a "Rangbang" style wedding site: a single scrolling page with a magazine feel, large serif headings, thin rules, a "Reply card" RSVP form that looks like a detachable card, and a small floating "Contents" button. Borrow that structure, not its black-and-white look: ours is painted and warm.

Couple: **Mohit** (groom, family from Ujjain) and **Anushree** (bride, family from Mumbai). Families: **Bhargava** (groom) and **Tayade** (bride). Dates: **Saturday 6 March 2027** and **Sunday 7 March 2027**; check-out is **Monday 8 March 2027, 10:00 AM**. Every date on the site says 2027.

Hard content rules:
- No Marathi (or any Devanagari) text anywhere. Names and words in English letters only.
- No claims about places we have not given you. Use the placeholders in `site.config.js` for anything unknown (address, map links, phone numbers, drive link, RSVP deadline, dress codes), clearly marked `TODO`. Venue name as we know it: "Raj Vasa" (spelling to be confirmed by the user, keep it in config).

## Schedule (use exactly this)
Saturday 6 March 2027
- Breakfast, 7:30 AM onwards
- Haldi ("Phoolon Ki Haldi"), 10:00 AM onwards
- Mehendi, 11:30 AM onwards
- Chaak-Bhaat, 12:30 PM onwards (snacks and lunch)
- Ghud-Chadhi, 4:00 PM onwards
- Borchoti, 6:30 PM onwards

Sunday 7 March 2027
- Breakfast, 7:30 AM
- Baraat, 8:30 AM
- The Wedding: Mangalashtaka & Vidhi, 10:30 AM to 1:00 PM
- Just Married, Let's Party!, from 7:00 PM

Monday 8 March 2027: Breakfast/Check-out, 10:00 AM.

## Sections (single page, in this order, with a sticky "Contents" button that opens an index)
1. **Hero**: full-bleed painting `assets/art/palace.webp`, "The Wedding Celebration of", "Mohit & Anushree", "6 · 7 March 2027". A deck of three playing cards (`assets/cards/queen.webp`, `king.webp`, `venue.webp`, backs `back-shiv-parvati.webp`) that flips to reveal on load, echoing the film (face-down card turns over, next card slides in). Use the cards exactly as supplied, never recolour or crop them.
2. **Our days** (schedule): one painted panel per event using the art in `assets/art/` (haldi, mehendi, chaak-bhaat-hall, ghud-chadhi, borchoti, baraat, wedding, party). Horizontal swipe on mobile or a vertical story, your choice, but it must feel crafted. Times in a clean Cinzel style.
3. **RSVP** ("Save us a seat"): a reply card, see below.
4. **Dress code**: per event, short, friendly, editable in config. Suggest colour moods (for example haldi: yellows and pastels; mehendi: greens and brights; wedding: rich traditional colours; party: festive evening). The user will edit them.
5. **Maps + transit**: venue name, address, "Open in Google Maps" button, "Directions" button, arrival notes, parking, nearest airport/railway station, local contact numbers, all from config placeholders. Embed nothing from Google; plain links only.
6. **Photo gallery**: two parts. (a) "Our story, in pictures": a gallery of the painted artworks in `assets/art/` with a soft lightbox. (b) "Share your photos and videos": a big, friendly button that opens the public Google Drive upload folder from `DRIVE_UPLOAD_URL` in config (the user will paste the link), with one line of instructions for guests. If the URL is still the placeholder, show the button disabled with "Link coming soon".
7. **Footer**: "Bhargava's & Tayade's Family ♥", "Let's partyyyyyyy!!!!!", "Check-out 8 March, 10:00 AM".

## RSVP reply card (the heart of the site)
Looks like a paper reply card with a dashed "Detach and return" line and a small stamped badge showing the reply-by date (from config). Fields:
- Full name (required)
- Phone or WhatsApp number (required) and Email (optional, for updates)
- Will you be there? Two options: "Joyfully accepts" / "Regretfully declines" (required)
- If accepting: which events will you join (checkbox per event from the schedule above), number of guests including you (1 to 10), names of the others in your party, side ("Bhargava family and friends" / "Tayade family and friends"), dietary needs, will you stay at the venue / need accommodation (yes/no), arrival and departure day, a message for the couple.
- Honeypot field for bots. Client-side validation with friendly inline messages. Disabled submit while sending, clear success state ("Thank you, see you in March"), clear error state with a retry and the WhatsApp fallback number from config.
- Submit: `fetch` POST (JSON as text/plain to avoid a CORS pre-flight) to `RSVP_ENDPOINT` in `site.config.js`, which will be a Google Apps Script web app that appends a row to a private Google Sheet. If the endpoint is still the placeholder, the form must say it is in preview mode and not pretend to send.
- Also create `apps-script/Code.gs`: a complete Apps Script `doPost` that validates, appends one row per reply to the sheet (header row created on first run, timestamp, all fields), rejects the honeypot, limits message length, and returns JSON. Plus `apps-script/SETUP.md` with the exact steps (create the Sheet, paste the script, Deploy as Web app with access "Anyone", paste the URL into config). Do not put any secret in the browser code.
- No tracking, no analytics, no third-party scripts or fonts.

## Look and feel (important)
Palette (CSS variables): cream paper `#f3e6c8` / lighter `#fbf3df`, deep maroon `#6a1b2d` (titles), antique gold `#b8862a` and `#d6a84a` (rules, borders), warm brown ink `#4a2a14` (body), saffron `#e9a23b`, dusty rose `#d98a8f`, soft sage `#7b8f49`. Dark night blue `#232a5c` only inside the party panel.
Fonts (local files in `assets/fonts`, load with @font-face, `font-display: swap`): Pinyon Script for names and big titles (maroon), Cinzel 500/600 for small caps labels, dates and times (letter-spaced, lining numerals), Cormorant Garamond 500/600 and italic for body text. Do not use any other font.
Texture and motifs: handmade paper feel (subtle grain via an inline SVG noise or CSS gradient, no big images), thin double gold hairline frames with tiny leaf-and-dot corners, a fine wavy dotted divider. A very light touch of Madhubani folk-art linework only: fine borders, tiny leaf and dot motifs, never heavy, never changing the palette.
Use the supplied paintings as full-bleed or framed panels and let them dissolve into cream paper at the edges (CSS mask gradients), the way our film does. Keep text readable (check contrast, 4.5:1 minimum for body text).
Motion: calm and slow. Only animate `transform` and `opacity`. Scroll reveals via IntersectionObserver (one shared observer), the card-flip in the hero, a gentle floating of petals made from a few CSS-animated elements (at most 12, stop when off screen). Everything must respect `prefers-reduced-motion` (no motion, content still fully visible).

## Technical requirements
- Files: `index.html`, `styles.css`, `app.js`, `site.config.js` (all editable values, commented), `apps-script/Code.gs`, `apps-script/SETUP.md`, `README.md` (how to edit config, how to preview by opening index.html, how to deploy to Netlify drop or GitHub Pages, in plain language).
- Mobile first, perfect at 360 px width, good on desktop (centre column up to about 980 px). No horizontal scroll.
- Performance: images are already webp and sized; add `width` and `height`, `loading="lazy"` except the hero image, `decoding="async"`. Preload the two main fonts. No layout shift. Total JS under 30 KB, no libraries.
- Accessibility: semantic landmarks, one h1, labelled inputs, visible focus rings, keyboard-operable Contents menu, lightbox and flip cards (Escape closes), alt text on every image, form errors announced via `aria-live`.
- Add `<meta name="robots" content="noindex">` (the site is private to invited guests), a proper `<title>` "Mohit & Anushree · 6–7 March 2027", Open Graph title and description (no image URL needed), and a theme-color of `#f3e6c8`.
- Keep the code tidy and commented where the reason is not obvious. No dead code.

## Done means
Open `index.html` in a browser (file://) and everything works: hero flip, sections, lightbox, Contents menu, form validation and the preview-mode message. At the end write a short `CHECKLIST.md` listing every TODO placeholder the user must fill in `site.config.js` (RSVP endpoint, drive upload link, venue address and map links, transit notes, contact numbers, reply-by date, dress codes, venue spelling).
