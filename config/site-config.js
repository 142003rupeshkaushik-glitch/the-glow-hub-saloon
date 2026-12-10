/* ==========================================================================
   THE GLOW HUB — SITE CONFIGURATION
   Edit contact details, the WhatsApp booking message, links and image
   overrides here. script.js reads this object and updates every button,
   link and image that carries the matching data-attribute.
   (index.html also contains the same values as no-JavaScript fallbacks and
   in the SEO structured data — see README.md › "Updating contact details".)
   ========================================================================== */
window.GLOW_CONFIG = {
  /* Phone number shown on the site (display format) */
  phoneDisplay: "+91 70428 07643",
  /* Phone number for tel: links (international, no spaces) */
  phoneTel: "+917042807643",
  /* WhatsApp number: country code + number, digits only */
  whatsappNumber: "917042807643",

  /* Default pre-filled WhatsApp booking message */
  whatsappMessage:
    "Hello The Glow Hub! I would like to book an appointment. Please share your available slots and service details.",

  /* Message used by service-specific buttons. {service} is replaced. */
  whatsappServiceMessage:
    "Hello The Glow Hub! I would like to book an appointment for {service}. Please share your available slots and service details.",

  /* Location */
  latitude: 28.618349,
  longitude: 77.0908533,
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=28.618349,77.0908533",

  /* Google listing / reviews link.
     Replace with the salon's exact Google Business review link
     (Google Business Profile › "Ask for reviews") once available. */
  googleReviewsUrl:
    "https://www.google.com/maps/search/?api=1&query=The%20Glow%20Hub%20Luxury%20Unisex%20Salon%2C%20Block%20C4B%2C%20Janakpuri%2C%20New%20Delhi%20110058",

  /* Verified Google rating */
  rating: "4.8",

  /* Official Instagram URL — leave empty until verified with the client.
     When filled, Instagram links appear automatically in the footer. */
  instagramUrl: "",

  /* Authentic Google reviews, copied with permission. Leave empty to show
     only the verified rating. Example entry:
     { name: "First name L.", text: "Review text…", date: "March 2026" } */
  reviews: [],

  /* Image overrides. Key = data-img value in index.html.
     Simplest route: overwrite the files in assets/images with the same
     names. Alternatively map a key to a new file here, e.g.
     "hero-portrait": "assets/images/salon-hero.webp" */
  images: {},

  /* Before / after slider. Supply an authorised client pair to replace the
     illustrative concept (and set illustrative to false). */
  transformation: {
    before: "",
    after: "",
    illustrative: true
  }
};
