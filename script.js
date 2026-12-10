/* ==========================================================================
   THE GLOW HUB — INTERACTIONS & MOTION
   Vanilla JS + GSAP/ScrollTrigger + Lenis (all vendored locally).
   Every feature degrades gracefully: without JS the page is fully readable
   and every link (WhatsApp, phone, maps) still works.
   ========================================================================== */
(function () {
  "use strict";

  var cfg = window.GLOW_CONFIG || {};
  var doc = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var animate = hasGSAP && !reduceMotion;

  clearTimeout(window.__glowFailsafe);
  if (!animate) doc.classList.add("no-anim");

  /* ----------------------------------------------------------------------
     1. CONFIG → DOM
     ---------------------------------------------------------------------- */
  function waUrl(message) {
    var num = String(cfg.whatsappNumber || "917042807643").replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(message || cfg.whatsappMessage || "");
  }
  function serviceWaUrl(serviceName) {
    var tpl = cfg.whatsappServiceMessage || cfg.whatsappMessage || "";
    return waUrl(tpl.replace("{service}", serviceName));
  }

  if (cfg.whatsappNumber) $$("[data-wa]").forEach(function (a) { a.href = waUrl(cfg.whatsappMessage); });
  if (cfg.phoneTel) {
    $$("[data-tel]").forEach(function (a) { a.href = "tel:" + cfg.phoneTel; if (cfg.phoneDisplay) a.textContent = cfg.phoneDisplay; });
    $$("[data-tel-btn]").forEach(function (a) { a.href = "tel:" + cfg.phoneTel; });
  }
  if (cfg.directionsUrl) $$("[data-directions]").forEach(function (a) { a.href = cfg.directionsUrl; });
  if (cfg.googleReviewsUrl) $$("[data-reviews-link]").forEach(function (a) { a.href = cfg.googleReviewsUrl; });
  if (cfg.rating) $$("[data-rating]").forEach(function (el) { el.textContent = cfg.rating; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  if (cfg.instagramUrl) {
    var ig = $("[data-instagram]");
    var igWrap = $("[data-instagram-wrap]");
    if (ig && igWrap) { ig.href = cfg.instagramUrl; igWrap.hidden = false; }
  }

  if (cfg.images) {
    Object.keys(cfg.images).forEach(function (key) {
      var path = cfg.images[key];
      if (!path) return;
      $$('[data-img="' + key + '"]').forEach(function (img) {
        img.removeAttribute("srcset");
        img.src = path;
        if (img.dataset.full) img.dataset.full = path;
      });
    });
  }

  (function transformationConfig() {
    var t = cfg.transformation || {};
    if (!t.before || !t.after) return;
    var after = $("[data-compare-after]");
    var before = $("[data-compare-before-img]");
    [after, before].forEach(function (img) { if (img) img.removeAttribute("srcset"); });
    if (after) after.src = t.after;
    if (before) { before.src = t.before; before.classList.remove("is-simulated"); }
    if (t.illustrative === false) { var note = $("[data-compare-note]"); if (note) note.hidden = true; }
  })();

  (function renderReviews() {
    var list = $("[data-review-cards]");
    var reviews = Array.isArray(cfg.reviews) ? cfg.reviews : [];
    if (!list || !reviews.length) return;
    var esc = function (s) { var d = document.createElement("div"); d.textContent = String(s || ""); return d.innerHTML; };
    var star = '<svg aria-hidden="true"><use href="#i-star"/></svg>';
    list.innerHTML = reviews.map(function (r) {
      return '<li class="review-card"><span class="stars">' + star + star + star + star + star + "</span>" +
        '<p class="review-card__text">“' + esc(r.text) + "”</p>" +
        '<p class="review-card__who">' + esc(r.name) + (r.date ? " · " + esc(r.date) : "") + " · Google</p></li>";
    }).join("");
    list.hidden = false;
  })();

  /* ----------------------------------------------------------------------
     2. SMOOTH SCROLL (Lenis) + ScrollTrigger sync
     ---------------------------------------------------------------------- */
  var lenis = null;
  if (animate && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    window.gsap.ticker.lagSmoothing(0);
  }
  if (hasGSAP) window.gsap.registerPlugin(window.ScrollTrigger);

  function lockScroll(lock) {
    if (lenis) { lock ? lenis.stop() : lenis.start(); }
    document.body.style.overflow = lock ? "hidden" : "";
  }

  function scrollToTarget(target) {
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { offset: 0, duration: 1.6, easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); } });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (id.length < 2) return;
    var target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    var delay = menuOpen ? 450 : 0;
    if (menuOpen) toggleMenu(false);
    setTimeout(function () { scrollToTarget(target); }, delay);
    if (history.replaceState) history.replaceState(null, "", id);
  });

  /* ----------------------------------------------------------------------
     3. NAVIGATION
     ---------------------------------------------------------------------- */
  var nav = $("[data-nav]");
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    var goingDown = y > lastY;
    nav.classList.toggle("is-hidden", goingDown && y > window.innerHeight * 0.9 && !menuOpen);
    lastY = y;
    var fab = $(".fab");
    if (fab) fab.classList.toggle("is-visible", y > window.innerHeight * 0.7);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  // Active section indicator
  var links = $$("[data-link]");
  var indicator = $(".nav__indicator");
  var linksWrap = $(".nav__links");
  function moveIndicator(link) {
    if (!indicator || !link || !linksWrap) return;
    var wrapRect = linksWrap.getBoundingClientRect();
    var r = link.getBoundingClientRect();
    if (!r.width) return;
    indicator.style.width = r.width + "px";
    indicator.style.transform = "translateX(" + (r.left - wrapRect.left) + "px)";
    indicator.classList.add("is-ready");
  }
  function setActive(id) {
    links.forEach(function (l) {
      var on = l.getAttribute("href") === "#" + id;
      l.classList.toggle("is-active", on);
      if (on) { l.setAttribute("aria-current", "true"); moveIndicator(l); } else l.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["home", "about", "services", "gallery", "experience", "contact"].forEach(function (id) {
      var s = document.getElementById(id); if (s) io.observe(s);
    });
  }
  links.forEach(function (l) {
    l.addEventListener("mouseenter", function () { moveIndicator(l); });
  });
  if (linksWrap) linksWrap.addEventListener("mouseleave", function () { moveIndicator($(".nav__link.is-active")); });
  window.addEventListener("resize", function () { moveIndicator($(".nav__link.is-active")); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveIndicator($(".nav__link.is-active")); });

  // Mobile menu
  var burger = $("[data-burger]");
  var menu = $("[data-menu]");
  var menuOpen = false;
  function toggleMenu(open) {
    menuOpen = typeof open === "boolean" ? open : !menuOpen;
    menu.classList.toggle("is-open", menuOpen);
    menu.setAttribute("aria-hidden", String(!menuOpen));
    burger.setAttribute("aria-expanded", String(menuOpen));
    burger.setAttribute("aria-label", menuOpen ? "Close menu" : "Open menu");
    nav.classList.remove("is-hidden");
    lockScroll(menuOpen);
    if (menuOpen) { var first = $(".menu__list a", menu); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 500); }
  }
  if (burger && menu) {
    burger.addEventListener("click", function () { toggleMenu(); });
    window.addEventListener("resize", function () { if (menuOpen && window.innerWidth > 1024) toggleMenu(false); });
  }

  /* ----------------------------------------------------------------------
     4. MARQUEES — clone groups so the loop never shows a seam
     ---------------------------------------------------------------------- */
  var marquees = $$("[data-marquee]");
  function buildMarquee(m) {
    var track = $(".marquee__track", m);
    if (!track) return;
    var groups = $$(".marquee__group", track);
    groups.slice(1).forEach(function (g) { g.remove(); });
    var group = groups[0];
    var gw = group.getBoundingClientRect().width;
    if (!gw) return;
    var needed = Math.ceil((m.clientWidth * 2) / gw) + 1;
    for (var i = 0; i < needed; i++) {
      var c = group.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    }
    var speed = parseFloat(m.dataset.speed) || 40; // px per second
    track.style.setProperty("--marquee-dist", gw + "px");
    track.style.setProperty("--marquee-dur", (gw / speed).toFixed(2) + "s");
  }
  function buildAllMarquees() { marquees.forEach(buildMarquee); }
  buildAllMarquees();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildAllMarquees);
  var mqTimer;
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastW) return; // ignore mobile URL-bar height changes
    lastW = window.innerWidth;
    clearTimeout(mqTimer); mqTimer = setTimeout(buildAllMarquees, 200);
  });

  /* ----------------------------------------------------------------------
     5. MOTION (GSAP + ScrollTrigger)
     ---------------------------------------------------------------------- */
  if (animate) {
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;

    // Hero entrance
    var tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
    tl.to(".hero__arch", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" })
      .to(".hero__img", { scale: 1.02, duration: 2.4 }, "-=1.1")
      .to(".hero .line__inner", { y: 0, duration: 1.4, stagger: 0.14 }, "-=2.2")
      .fromTo("[data-hero-fade]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, "-=1.1")
      .to(".badge-rotor", { scale: 1, duration: 1, ease: "back.out(1.7)", clearProps: "transform" }, "-=0.9");

    // Hero scroll parallax
    gsap.to(".hero__media", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__content", { yPercent: -8, opacity: 0.25, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // Split-line headlines
    $$("[data-split]").forEach(function (h) {
      var lines = $$(".line__inner", h);
      gsap.set(lines, { yPercent: 115 });
      ST.create({
        trigger: h, start: "top 88%", once: true,
        onEnter: function () { gsap.to(lines, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.12 }); }
      });
    });

    // Generic reveals
    $$("[data-reveal]").forEach(function (el) {
      gsap.set(el, { opacity: 0, y: 36 });
      ST.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function () { gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out" }); }
      });
    });

    // Image clip reveals
    $$("[data-clip]").forEach(function (el) {
      gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)" });
      ST.create({
        trigger: el, start: "top 88%", once: true,
        onEnter: function () { gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", clearProps: "clipPath" }); }
      });
    });

    // Parallax photography
    $$("[data-parallax]").forEach(function (img) {
      var f = parseFloat(img.dataset.parallax) || 0.1;
      gsap.fromTo(img, { yPercent: -f * 50 }, {
        yPercent: f * 50, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // Services — staggered entrance
    gsap.set(".svc", { opacity: 0, y: 80 });
    ST.batch(".svc", {
      start: "top 92%", once: true,
      onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", stagger: 0.14 }); }
    });

    // Gallery tiles
    gsap.set(".tile", { opacity: 0, y: 50 });
    ST.batch(".tile", {
      start: "top 94%", once: true,
      onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08 }); }
    });

    // Transformation word drift
    gsap.fromTo(".transform__bigword span", { xPercent: 5 }, {
      xPercent: -35, ease: "none",
      scrollTrigger: { trigger: ".transform", start: "top bottom", end: "bottom top", scrub: true }
    });

    // Reviews number count-up
    var count = $("[data-count]");
    if (count) {
      var target = parseFloat(count.textContent) || 4.8;
      var obj = { v: 0 };
      ST.create({
        trigger: count, start: "top 85%", once: true,
        onEnter: function () {
          gsap.to(obj, { v: target, duration: 1.8, ease: "power2.out", onUpdate: function () { count.textContent = obj.v.toFixed(1); } });
        }
      });
    }

    // Footer closing statement
    var fLines = $$(".footer__statement .line__inner");
    gsap.set(fLines, { yPercent: 115 });
    ST.create({
      trigger: ".footer__statement", start: "top 92%", once: true,
      onEnter: function () { gsap.to(fLines, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.12 }); }
    });
    gsap.from(".footer__grid > *", { opacity: 0, y: 40, duration: 1, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: ".footer__grid", start: "top 90%", once: true } });

    // Refresh after images/fonts settle
    window.addEventListener("load", function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }

  /* ----------------------------------------------------------------------
     6. DIALOG HELPERS (focus trap / restore)
     ---------------------------------------------------------------------- */
  function trapFocus(container, e) {
    if (e.key !== "Tab") return;
    var f = $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', container)
      .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ----------------------------------------------------------------------
     7. SERVICE MODAL
     ---------------------------------------------------------------------- */
  var SERVICES = {
    treatments: {
      num: "01", title: "Hair Treatments", img: "svc-treatments",
      alt: "Hair being washed and treated at a salon basin",
      lead: "Healthy hair is the foundation of every great look. Our hair treatments are personalised to your hair’s texture, condition and goals, helping it look and feel softer, shinier and stronger.",
      list: ["Personalised to your hair type and concerns", "Care focused on softness, shine and manageability", "An unhurried, relaxing salon ritual", "Ask us how to maintain your results at home"]
    },
    cuts: {
      num: "02", title: "Hair Cuts", img: "svc-cuts",
      alt: "Barber giving a man a precise haircut",
      lead: "From sharp, classic grooming to soft, contemporary shapes, every cut is tailored to your features, your hair and the way you live — for everyone who walks through our doors.",
      list: ["Cuts for every gender and hair type", "Shaped around your features and lifestyle", "Classic, modern and statement looks", "Finished and styled before you leave"]
    },
    styling: {
      num: "03", title: "Hair Styling", img: "svc-styling",
      alt: "Stylist blow-drying a client’s hair",
      lead: "Whether it’s a polished blow-dry, effortless waves or a look for a special occasion, our styling brings movement, volume and finish to your hair.",
      list: ["Everyday polish or occasion glamour", "Movement, volume and a refined finish", "Looks designed around your moment", "Ask us which style suits your hair best"]
    },
    colour: {
      num: "04", title: "Hair Colouring", img: "svc-colour",
      alt: "Woman with long, lavender-toned coloured hair",
      lead: "Vibrant statement shades, soft natural dimension or a subtle refresh — colour chosen to complement your skin tone, your features and your personality.",
      list: ["Shades selected to complement you", "From subtle tones to vibrant expression", "Colour that reflects your personality", "Ask us how to care for coloured hair"]
    },
    transformations: {
      num: "05", title: "Hair Transformations", img: "svc-transform",
      alt: "Stylist setting hair in rollers for a new look",
      lead: "Ready for a new chapter? A hair transformation brings cut, colour and styling together into a considered new look that still feels entirely like you.",
      list: ["Begins with a conversation about your vision", "Cut, colour and styling planned together", "Bold changes or refined evolutions", "A finish that feels confident — and you"]
    },
    nails: {
      num: "06", title: "Nail Art", img: "svc-nails",
      alt: "Hand with glossy dark nail art and gold detailing",
      lead: "From minimal, refined details to intricate statement designs, nail art is a small canvas for big personality.",
      list: ["Minimal and elegant designs", "Intricate, expressive artistry", "Looks for everyday wear and occasions", "Designs inspired by your personal style"]
    }
  };

  var modal = $("[data-modal]");
  var lastFocus = null;
  function imgPath(key, size) {
    if (cfg.images && cfg.images[key]) return cfg.images[key];
    return "assets/images/" + key + "-" + size + ".webp";
  }
  function openService(key) {
    var s = SERVICES[key];
    if (!s || !modal) return;
    lastFocus = document.activeElement;
    var img = $("[data-modal-img]", modal);
    img.src = imgPath(s.img, 1600);
    img.alt = s.alt;
    $("[data-modal-num]", modal).textContent = s.num + " — Service";
    $("[data-modal-title]", modal).textContent = s.title;
    $("[data-modal-lead]", modal).textContent = s.lead;
    $("[data-modal-list]", modal).innerHTML = s.list.map(function (li) { var d = document.createElement("li"); d.textContent = li; return d.outerHTML; }).join("");
    $("[data-modal-cta]", modal).href = serviceWaUrl(s.title);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    lockScroll(true);
    setTimeout(function () { $(".modal__close", modal).focus({ preventScroll: true }); }, 60);
  }
  function closeService() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    lockScroll(false);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  if (modal) {
    modal.setAttribute("data-lenis-prevent", "");
    $$("[data-open-service]").forEach(function (b) {
      b.addEventListener("click", function () { openService(b.dataset.openService); });
    });
    $$("[data-close-modal]", modal).forEach(function (b) { b.addEventListener("click", closeService); });
    modal.addEventListener("keydown", function (e) { trapFocus(modal, e); });
  }

  /* ----------------------------------------------------------------------
     8. BEFORE / AFTER COMPARISON
     ---------------------------------------------------------------------- */
  (function compare() {
    var wrap = $("[data-compare]");
    if (!wrap) return;
    var frame = $(".compare__frame", wrap);
    var range = $("[data-compare-range]", wrap);
    var dragging = false;
    function set(pct) {
      pct = Math.max(0, Math.min(100, pct));
      frame.style.setProperty("--pos", pct + "%");
      range.value = pct;
    }
    function fromEvent(e) {
      var r = frame.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    }
    frame.addEventListener("pointerdown", function (e) {
      dragging = true; wrap.classList.add("is-dragging");
      frame.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    frame.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) {
      frame.addEventListener(t, function () { dragging = false; wrap.classList.remove("is-dragging"); });
    });
    range.addEventListener("input", function () { set(parseFloat(range.value)); });

    // Gentle intro sweep so users discover the interaction
    if (animate) {
      var o = { p: 50 };
      window.ScrollTrigger.create({
        trigger: frame, start: "top 70%", once: true,
        onEnter: function () {
          window.gsap.timeline()
            .to(o, { p: 22, duration: 0.9, ease: "power2.inOut", onUpdate: function () { if (!dragging) set(o.p); } })
            .to(o, { p: 72, duration: 1.1, ease: "power2.inOut", onUpdate: function () { if (!dragging) set(o.p); } })
            .to(o, { p: 50, duration: 0.8, ease: "power2.inOut", onUpdate: function () { if (!dragging) set(o.p); } });
        }
      });
    }
  })();

  /* ----------------------------------------------------------------------
     9. GALLERY FILTER + LIGHTBOX
     ---------------------------------------------------------------------- */
  var tiles = $$(".tile");
  var filters = $$("[data-filter]");
  function visibleTiles() { return tiles.filter(function (t) { return !t.classList.contains("is-hidden"); }); }
  function applyFilter(cat) {
    filters.forEach(function (f) {
      var on = f.dataset.filter === cat;
      f.classList.toggle("is-active", on);
      f.setAttribute("aria-pressed", String(on));
    });
    var swap = function () {
      tiles.forEach(function (t) { t.classList.toggle("is-hidden", !(cat === "all" || t.dataset.cat === cat)); });
      if (animate) {
        window.gsap.fromTo(visibleTiles(), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 });
        window.ScrollTrigger.refresh();
      }
    };
    if (animate) {
      window.gsap.to(visibleTiles(), { opacity: 0, y: 16, duration: 0.3, ease: "power2.in", stagger: 0.015, onComplete: swap });
    } else swap();
  }
  filters.forEach(function (f) { f.addEventListener("click", function () { applyFilter(f.dataset.filter); }); });

  var lb = $("[data-lb]");
  var lbImg = $("[data-lb-img]");
  var lbIndex = 0;
  var lbFocus = null;
  function showLb(i) {
    var items = visibleTiles();
    if (!items.length) return;
    lbIndex = (i + items.length) % items.length;
    var img = $("img", items[lbIndex]);
    lbImg.classList.remove("is-loaded");
    lbImg.onload = function () { lbImg.classList.add("is-loaded"); };
    lbImg.src = img.dataset.full || img.currentSrc || img.src;
    lbImg.alt = img.alt;
    if (lbImg.complete) lbImg.classList.add("is-loaded");
    $("[data-lb-cat]", lb).textContent = items[lbIndex].querySelector(".tile__cap").textContent;
    $("[data-lb-count]", lb).textContent = String(lbIndex + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0");
  }
  function openLb(i) {
    lbFocus = document.activeElement;
    showLb(i);
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    lockScroll(true);
    setTimeout(function () { $("[data-lb-close]", lb).focus({ preventScroll: true }); }, 60);
  }
  function closeLb() {
    if (!lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    lockScroll(false);
    if (lbFocus) lbFocus.focus({ preventScroll: true });
  }
  if (lb) {
    lb.setAttribute("data-lenis-prevent", "");
    $$("[data-lightbox]").forEach(function (btn) {
      btn.addEventListener("click", function () { openLb(visibleTiles().indexOf(btn.parentElement)); });
    });
    $("[data-lb-close]", lb).addEventListener("click", closeLb);
    $("[data-lb-prev]", lb).addEventListener("click", function () { showLb(lbIndex - 1); });
    $("[data-lb-next]", lb).addEventListener("click", function () { showLb(lbIndex + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    lb.addEventListener("keydown", function (e) { trapFocus(lb, e); });
    var sx = 0;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    });
  }

  // Global keys
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeService(); closeLb(); if (menuOpen) { toggleMenu(false); burger.focus(); } }
    if (lb && lb.classList.contains("is-open")) {
      if (e.key === "ArrowRight") showLb(lbIndex + 1);
      if (e.key === "ArrowLeft") showLb(lbIndex - 1);
    }
  });
  if (menu) menu.addEventListener("keydown", function (e) { if (menuOpen) trapFocus(menu, e); });

  /* ----------------------------------------------------------------------
     10. BUTTON FEEDBACK
     ---------------------------------------------------------------------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".btn, .fab, .badge-rotor");
    if (!b) return;
    b.classList.remove("is-clicked");
    void b.offsetWidth;
    b.classList.add("is-clicked");
    setTimeout(function () { b.classList.remove("is-clicked"); }, 520);
  });

  /* ----------------------------------------------------------------------
     11. SIGNATURE SCISSORS CURSOR (desktop / fine pointer only)
     ---------------------------------------------------------------------- */
  (function cursor() {
    var el = $(".cursor");
    if (!el || !finePointer) return;
    var sc = $(".cursor__scissors", el);
    var ring = $(".cursor__ring", el);
    var label = $(".cursor__label", el);
    if (!sc || !ring || !("translate" in sc.style)) return;
    doc.classList.add("has-cursor");
    el.classList.add("is-hidden");

    var TIP = 10.4; // tip offset inside the 52px svg
    var x = -100, y = -100, tx = -100, ty = -100, rot = 0, seen = false;
    var lerp = reduceMotion ? 1 : 0.38;

    document.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = e.clientX; ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; }
      el.classList.remove("is-hidden");
    }, { passive: true });
    document.addEventListener("mouseleave", function () { el.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", function () { if (seen) el.classList.remove("is-hidden"); });

    var interactive = 'a, button, [role="button"], input, label, select, summary, .filter';
    document.addEventListener("pointerover", function (e) {
      var t = e.target;
      if (t.tagName === "IFRAME") { el.classList.add("is-hidden"); return; }
      var view = t.closest("[data-lightbox]") ? "View" : t.closest(".svc__btn") ? "Explore" : t.closest(".compare__frame") ? "Drag" : "";
      el.classList.toggle("is-view", !!view);
      if (view) label.textContent = view;
      el.classList.toggle("is-hover", !view && !!t.closest(interactive));
    });
    document.addEventListener("pointerdown", function () {
      el.classList.remove("is-snip"); void el.offsetWidth; el.classList.add("is-snip");
      setTimeout(function () { el.classList.remove("is-snip"); }, 340);
    });

    function loop() {
      x += (tx - x) * lerp;
      y += (ty - y) * lerp;
      var target = reduceMotion ? 0 : Math.max(-22, Math.min(22, (tx - x) * 0.9));
      rot += (target - rot) * 0.18;
      var hoverScale = el.classList.contains("is-hover") ? 1.18 : 1;
      sc.style.translate = (x - TIP) + "px " + (y - TIP) + "px";
      sc.style.rotate = rot.toFixed(2) + "deg";
      sc.style.scale = String(hoverScale);
      ring.style.translate = x + "px " + y + "px";
      window.requestAnimationFrame(loop);
    }
    window.requestAnimationFrame(loop);
  })();
})();
