# Pre-Share Checklist (`site.config.js`)

Fill in every item below in `site.config.js` before sending the link on WhatsApp. Nothing marked `TODO` should remain.

- [ ] Confirm the spelling of `"Raj Vasa"` in `venue.name` before sharing.
- [ ] **RSVP endpoint** (`RSVP_ENDPOINT`): follow `apps-script/SETUP.md`, deploy the Google Apps Script Web App, and paste the `/exec` URL. This turns off Preview Mode.
- [ ] **Google Drive photo upload link** (`DRIVE_UPLOAD_URL`): paste your public shared Drive folder link where guests can upload photos and videos. (Also double-check folder permissions so guests can upload without friction.)
- [ ] **RSVP reply-by date** (`rsvpDeadline.stampMonth`, `stampDay`, `stampYear`, `fullText`): confirm the cutoff date and remove `TODO:`.
- [ ] **WhatsApp fallback contact** (`rsvpFallback.displayName`, `displayPhone`, `whatsappDigits`): fill in the backup contact name, display phone, and country-code digits with no spaces (e.g. `"919876543210"`).
- [x] Added the venue address and PIN code in `venue.addressLines`.
- **Google Maps link** (`venue.googleMapsUrl`) & **Directions link** (`venue.directionsUrl`): currently set to `https://maps.app.goo.gl/jds25HbtxD7WqfcYA` (and encoded in the scannable QR card). Update both — and re-generate the inline QR SVG — if the pin changes.
- [ ] **Transit & arrival notes** (`venue.arrivalNotes`, `parkingNotes`, `nearestAirport`, `nearestStation`): fill in check-in/gate details, parking, nearest airport, and nearest railway station with approximate drive times.
- [ ] **Local contact numbers** (`venue.localContacts`): fill in names and phone numbers for the Bhargava family contact, Tayade family contact, and venue/travel desk.
- [ ] **Dress codes** (`dressCodeComingSoon`, `dressCodes`): currently displays "Coming soon". Review/edit the suggested colour moods in `dressCodes`, remove `TODO:` notes, and switch `dressCodeComingSoon: false` when ready to publish them.

## Before you hit send
- [ ] Remove any internal draft files you do not want hosted publicly (`BRIEF.md`, `reference-rangbang.png`, `agy-run.log`, `CHECKLIST.md`) if uploading directly to a public host or GitHub repo.
- [ ] Submit one real test RSVP, confirm it lands in your `RSVPs` Google Sheet tab, then delete the test row.
- [ ] Open the live link on a phone via WhatsApp preview to confirm title, hero painting, card flip, schedule dates (`2027`), map links, and upload link all work smoothly.
