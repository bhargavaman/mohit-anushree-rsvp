/**
 * Editable configuration for Mohit & Anushree's wedding website.
 * Replace every value marked "TODO" before sharing. Keep quotes around text.
 * Do NOT put passwords or secrets here — everything is visible to guests.
 */
window.SITE_CONFIG = {
  // Gallery music. Set to "instrumentals" to use the CC BY soundtrack.
  albumSoundtrack: "hits",

  // 1. RSVP & Photo Upload Links
  // Live Google Apps Script Web App URL (see apps-script/SETUP.md).
  RSVP_ENDPOINT: "https://script.google.com/macros/s/AKfycbzJfJ0lEa6jkLpsAktu6uJqlFkErFBB5E_ckz7Q8Gzu8Hlz_CXk1YAo4idFew7lNkEO-A/exec",

  // Public Google Drive folder link for guest photo/video uploads.
  DRIVE_UPLOAD_URL: "https://drive.google.com/drive/folders/1ch30w_BWtXKEbLaP6BhcQmbF15vFHgwZ?usp=sharing",

  // 2. Couple, Families & Dates
  couple: {
    groom: "Mohit",
    groomFamily: "Bhargava",
    groomCity: "Ujjain",
    bride: "Anushree",
    brideFamily: "Tayade",
    brideCity: "Mumbai"
  },

  dates: {
    heroLine: "6 · 7 March 2027",
    mastheadShort: "MAR 2027",
    saturdayLabel: "Saturday 6 March 2027",
    sundayLabel: "Sunday 7 March 2027",
    checkoutLine: "Check-out Monday 8 March 2027, 10:00 AM",
    footerCheckout: "Check-out 8 March 2027, 10:00 AM"
  },

  // TODO: Confirm your preferred RSVP reply-by date before sending.
  rsvpDeadline: {
    stampMonth: "FEB",
    stampDay: "10",
    stampYear: "2027",
    fullText: "TODO: Wednesday, 10 February 2027"
  },

  // TODO: WhatsApp fallback number if a guest's form cannot send.
  // Include country code with no spaces in `whatsappDigits` (e.g. "919876543210").
  rsvpFallback: {
    displayName: "TODO: Family RSVP contact name",
    displayPhone: "TODO: +91 XXXXX XXXXX",
    whatsappDigits: "TODO_WHATSAPP_DIGITS"
  },

  // 3. Venue, Maps & Transit (no Google embeds — plain links only)
  venue: {
    // TODO: Confirm exact spelling of the venue name.
    name: "Raj Vasa",

    addressLines: [
      "Behind Navgrah Shani Mandir, Motibagh Colony, Dhediya",
      "Ujjain, Madhya Pradesh 456664"
    ],

    // Google Maps link provided for the venue pin.
    googleMapsUrl: "https://maps.app.goo.gl/jds25HbtxD7WqfcYA",

    // Direct Google Maps directions link.
    directionsUrl: "https://maps.app.goo.gl/jds25HbtxD7WqfcYA",

    // TODO: Update arrival, parking, and transit notes for guests.
    arrivalNotes: "TODO: Check-in time, gate instructions, and welcome desk details.",
    parkingNotes: "TODO: On-site / valet parking details for guests driving in.",
    nearestAirport: "TODO: Nearest airport name and approximate drive time.",
    nearestStation: "TODO: Nearest railway station name and approximate drive time.",

    // TODO: Add 1 to 3 local family or coordinator phone numbers.
    localContacts: [
      {
        label: "Bhargava family contact",
        name: "Aman Bhargava",
        phone: "+91 98205 75262"
      },
      {
        label: "Tayade family contact",
        name: "Abhiruchi Tayade",
        phone: "+91 90224 80878"
      },
      {
        label: "Venue / travel desk",
        name: "TODO: Coordinator name",
        phone: "TODO: +91 XXXXX XXXXX"
      }
    ]
  },

  // 4. Dress Code (set dressCodeComingSoon to false once finalised)
  dressCodeComingSoon: true,
  dressCodeComingSoonText: "Attire guidance and colour moods for both days will be shared here soon.",
  dressCodeNote: "Suggested colour moods only — wear whatever makes you feel joyful and comfortable.",
  dressCodes: [
    {
      event: "Phoolon Ki Haldi",
      dayTime: "Saturday 6 March 2027 · 10:00 AM",
      mood: "Yellows, marigolds & soft pastels",
      note: "TODO: Confirm dress guidance — light, breathable fabrics that do not mind a splash of haldi and petals.",
      swatches: ["#e9a23b", "#f6d379", "#fbf3df", "#d98a8f"]
    },
    {
      event: "Mehendi",
      dayTime: "Saturday 6 March 2027 · 11:30 AM",
      mood: "Greens, brights & easy daytime prints",
      note: "TODO: Confirm dress guidance — relaxed sleeves work best while your henna dries.",
      swatches: ["#7b8f49", "#4f6d34", "#e9a23b", "#d98a8f"]
    },
    {
      event: "Chaak & Bhaat",
      dayTime: "Saturday 6 March 2027 · 12:30 PM",
      mood: "Warm traditional hues & comfortable ethnic wear",
      note: "TODO: Confirm dress guidance — festive daytime attire for rituals, snacks, and lunch.",
      swatches: ["#b8862a", "#d6a84a", "#f3e6c8", "#a84448"]
    },
    {
      event: "Borchoti",
      dayTime: "Saturday 6 March 2027 · 5:00 PM",
      mood: "Sunset tones, jewel accents & light evening layers",
      note: "TODO: Confirm dress guidance — golden-hour warmth by the pool, dinner to follow.",
      swatches: ["#c95f4a", "#d98a8f", "#d6a84a", "#6a1b2d"]
    },
    {
      event: "Baraat & Wedding",
      dayTime: "Sunday 7 March 2027 · 8:30 AM – 1:00 PM",
      mood: "Rich traditional colours & celebratory silks",
      note: "TODO: Confirm dress guidance — heritage weaves, bright dupattas, and comfortable footwear for the baraat.",
      swatches: ["#6a1b2d", "#b8862a", "#e9a23b", "#7b8f49"]
    },
    {
      event: "Just Married, Let's Party!",
      dayTime: "Sunday 7 March 2027 · from 7:00 PM",
      mood: "Festive evening glamour & sparkle",
      note: "TODO: Confirm dress guidance — Indo-western, cocktail, or dressy ethnic ready for the dance floor.",
      swatches: ["#232a5c", "#d6a84a", "#d98a8f", "#6a1b2d"]
    }
  ],

  // 5. RSVP Days (Day 1 and Day 2 only)
  rsvpDays: [
    { id: "day-1", label: "Day 1", day: "Saturday 6 March 2027", time: "Breakfast, Haldi, Mehendi, Chaak & Bhaat, Borchoti" },
    { id: "day-2", label: "Day 2", day: "Sunday 7 March 2027", time: "Breakfast, Baraat, Swaagat, Wedding & Party" }
  ],

  // 6. Photo Upload Instructions
  driveUploadNote: "Drop your favourite photos and short videos from the celebrations straight into our shared Drive folder."
};
