# The Glow Hub — Luxury Unisex Salon Website

A premium, fully static website for **The Glow Hub Luxury Unisex Salon** (थे ग्लो हब लक्जरी यूनिसेक्स सैलून),
Block C4B, West, Janakpuri, New Delhi 110058 · +91 70428 07643.

- Pure **HTML5 + CSS3 + vanilla JavaScript**. No build step, no backend, no database, no forms.
- Motion uses **GSAP 3.12.5 + ScrollTrigger** and **Lenis** smooth scrolling. All three are **bundled locally** in `assets/vendor/`, so there are no CDN dependencies.
- Fonts (Cormorant Garamond, Manrope, Italiana) are **self-hosted** WOFF2 files under the SIL Open Font License.
- Every appointment CTA opens **WhatsApp** with a pre-filled message.
- Works by opening `index.html` directly, on Netlify, and on Hostinger shared hosting (`public_html`).

---

## File structure

```
the-glow-hub/
├── index.html            ← all page content, SEO meta + LocalBusiness structured data
├── style.css             ← layout, components, responsive rules, animation states
├── script.js             ← interactions, motion, cursor, gallery, modal, slider
├── README.md
├── robots.txt
├── sitemap.xml
├── config/
│   ├── theme.css         ← BRAND COLOURS, fonts, spacing (edit here)
│   └── site-config.js    ← PHONE, WHATSAPP, MESSAGES, LINKS, IMAGE OVERRIDES (edit here)
└── assets/
    ├── images/           ← WebP photos in 800px + 1600px widths, og-image.jpg
    ├── fonts/            ← self-hosted WOFF2 fonts
    ├── logo/             ← favicon.svg, favicon-32.png, apple-touch-icon.png, wordmark.svg
    ├── icons/            ← (icons are an inline SVG sprite at the top of index.html)
    └── vendor/           ← gsap.min.js, ScrollTrigger.min.js, lenis.min.js
```

## Page sections

1. Floating navigation: transparent over the hero, turns solid on scroll, hides when scrolling down, has an animated active-section indicator and a full-screen mobile menu.
2. Cinematic hero: arched image mask reveal, split-line headline, parallax, rotating "Book your glow" badge and a scroll cue.
3. Crossing infinite marquees with no seam at the loop point.
4. Brand introduction (About): asymmetric editorial layout with clip-reveals and parallax.
5. Services: a staggered six-item grid. Each item opens a detail modal with a service-specific WhatsApp CTA.
6. Hair Transformation: before/after drag slider (mouse, touch and keyboard).
7. Gallery: filterable masonry grid with a full-screen lightbox (arrow keys, swipe, Esc).
8. The Experience ("Why The Glow Hub"): the four brand pillars.
9. Reviews: the verified 4.8 Google rating, links to Google reviews, and optional verified review cards.
10. Booking: full-width WhatsApp CTA.
11. Location & contact: map embed, Get Directions, click-to-call, WhatsApp.
12. Footer: "Let your glow speak.", navigation, services, contact and back-to-top.

The **signature scissors cursor** appears only on mouse/trackpad devices. Touch devices keep native behaviour. If JavaScript fails to load, the normal cursor remains.

---

## Run locally

Option A: double-click `index.html`. Everything works except the Google Map, which some browsers block on `file://`.

Option B (recommended): run a tiny local server from the project folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

---

## Deploy a client preview on Netlify

**Drag & drop (fastest):** log in at <https://app.netlify.com>, open **Sites**, and drag the whole `the-glow-hub` folder onto the deploy area. Netlify gives you a preview URL.

**From GitHub:** push this folder to a GitHub repository. In Netlify choose **Add new site → Import an existing project → GitHub**, pick the repository, and use these settings:
- Build command: *(leave empty)*
- Publish directory: `/` (or the folder name if the site is in a subfolder of the repository)

Nothing in the site is Netlify-specific, and no Netlify URL is hard-coded.

## Deploy to Hostinger (final delivery)

1. In hPanel, open **Websites → Manage → File Manager**, then open `public_html`.
2. Delete Hostinger's placeholder `default.php` / `index.php` if present.
3. Upload the **contents** of `the-glow-hub/` (not the folder itself): `index.html`, `style.css`, `script.js`, `robots.txt`, `sitemap.xml`, `config/` and `assets/`.
   - Tip: zip the contents, upload the zip, then right-click → **Extract**.
4. Visit the domain. `index.html` is served automatically.
5. In hPanel, enable **SSL** (Security → SSL) so the site runs on `https://`.

All paths are relative, so the site also works inside a subfolder.

## Connect the final custom domain

1. **Find and replace** `your-domain.com` with the real domain in these files:
   - `index.html` (canonical, Open Graph, Twitter and structured-data URLs)
   - `sitemap.xml`
   - `robots.txt`
2. **On Hostinger:** add or point the domain in hPanel (Domains). If the domain is registered elsewhere, set its nameservers to Hostinger's, or point the A record to the hosting IP shown in hPanel.
3. **On Netlify (preview only):** go to Site settings → Domain management → Add custom domain, then follow the DNS instructions.
4. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.
5. Add the website URL to the salon's Google Business Profile.

---

## Update the phone number / WhatsApp number

Edit **`config/site-config.js`**:

```js
phoneDisplay: "+91 70428 07643",   // shown on the page
phoneTel: "+917042807643",         // used in tel: links
whatsappNumber: "917042807643",    // country code + number, digits only
```

The script updates every button and link from this file. For full consistency (no-JavaScript fallback and SEO), also find and replace the old number in `index.html`:
`917042807643`, `+917042807643`, `+91 70428 07643` and `+91-70428-07643` (structured data).

## Update the WhatsApp message

Edit **`config/site-config.js`**:

```js
whatsappMessage: "Hello The Glow Hub! I would like to book an appointment. Please share your available slots and service details.",
whatsappServiceMessage: "Hello The Glow Hub! I would like to book an appointment for {service}. Please share your available slots and service details.",
```

`{service}` is replaced with the service name when a guest books from a service's detail panel. The message is URL-encoded automatically.

## Change brand colours

Edit **`config/theme.css`**. Every colour on the site comes from these variables:

```css
--c-burgundy: #703B4B;  /* Deep Burgundy Mauve */
--c-rose:     #A76071;  /* Dusty Rose */
--c-blush:    #DEAEAF;  /* Soft Blush Pink */
--c-ivory:    #F8EEE6;  /* Warm Ivory */
--c-plum:     #38242B;  /* Dark Plum text */
```

The translucent tints just below them (`--c-burgundy-90`, `--c-ivory-70` and so on) use the same RGB values. Update those numbers too if you change a base colour. Also update `<meta name="theme-color">` in `index.html` and the colours in `assets/logo/favicon.svg`.

## Replace images (swap in real salon photography)

The current photos are **royalty-free Unsplash images (Unsplash License)** used as temporary placeholders. No authentic, rights-cleared photos of The Glow Hub were publicly available at build time.

**Easiest route:** keep the file names and overwrite the files in `assets/images/`. Each photo has two widths:

| Key (`data-img`) | Used in | Files |
|---|---|---|
| `hero-portrait` | Hero arch (also a 2400px version) | `hero-portrait-800/1600/2400.webp` |
| `intro-interior`, `intro-styling` | About section | `intro-*-800/1600.webp` |
| `svc-treatments`, `svc-cuts`, `svc-styling`, `svc-colour`, `svc-transform`, `svc-nails` | Service grid + modal | `svc-*-800/1600.webp` |
| `gal-cut-*`, `gal-colour-*`, `gal-style-*`, `gal-int-*`, `gal-nail-*` | Gallery | `gal-*-800/1600.webp` |
| `why-wash`, `why-barber` | Experience section | `why-*-800/1600.webp` |

Export photos as **WebP** (quality 70–80): one about 800px wide and one about 1600px wide.

**Alternative:** map a key to any new file in `config/site-config.js`:

```js
images: { "hero-portrait": "assets/images/glowhub-hero.webp" }
```

To add or remove gallery photos, copy or delete a `<li class="tile">` block in the gallery section of `index.html` and set its `data-cat` to one of `cuts`, `colour`, `styling`, `interiors` or `nails`.

Also replace `assets/images/og-image.jpg` (1200×630), the social-sharing preview.

### Before / after slider

The slider currently shows an **illustrative concept**: one stock portrait with a desaturated "before". It is clearly labelled *"Illustrative concept only — not a client result."* Once the client supplies an **authorised** real transformation pair:

```js
transformation: { before: "assets/images/client-before.webp", after: "assets/images/client-after.webp", illustrative: false }
```

## Reviews

Only the **verified 4.8 Google rating** is shown. No testimonials have been invented. To show real reviews (with the reviewer's permission), add them in `config/site-config.js`:

```js
reviews: [ { name: "Priya S.", text: "Exact review text from Google…", date: "March 2026" } ]
```

Cards appear automatically as a horizontally scrolling row. Set `googleReviewsUrl` to the salon's exact Google review link (Google Business Profile → *Ask for reviews*).

The rating is deliberately **not** included in the structured data. Google does not allow businesses to mark up their own ratings (self-serving review markup).

## Instagram

No official Instagram account could be verified. Once confirmed, set `instagramUrl` in `config/site-config.js` and the footer link appears automatically.

## Opening hours

Opening hours are **not published** because they have not been verified. The contact section asks guests to call or WhatsApp to confirm timings. Once the client confirms the hours, add them to the "Timings" row in `index.html` and add `openingHoursSpecification` to the structured data.

---

## Technical notes

- **Accessibility:** semantic landmarks, skip link, single `h1`, logical heading order, alt text, keyboard-operable modal, lightbox, menu and slider (focus trapped, Esc to close), and `prefers-reduced-motion` support (animations, smooth scroll and marquees switch off).
- **Progressive enhancement:** without JavaScript, all content is visible and every CTA still works. A failsafe reveals the hero even if the animation scripts fail.
- **Performance:** WebP images with `srcset`/`sizes`; lazy loading below the fold; the hero image and key fonts are preloaded; `font-display: swap`; width/height attributes prevent layout shift; about 130 KB of JavaScript in total.
- **SEO:** descriptive title and meta description, Open Graph and Twitter cards, canonical placeholder, `HairSalon`/`NailSalon` JSON-LD with address, geo coordinates, phone and services, plus `sitemap.xml` and `robots.txt`.
- **Licences:** GSAP is free under GreenSock's standard license (including commercial use); Lenis is MIT; the fonts are SIL OFL; the photos are under the Unsplash License.
