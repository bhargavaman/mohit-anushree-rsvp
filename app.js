/* Mohit & Anushree · Wedding Invitation & RSVP (vanilla JS, works offline over file://) */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var cfg = window.SITE_CONFIG || {};
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Magic UI Animated Theme Toggler, adapted for the static invitation.
  function initThemeToggle() {
    var root = document.documentElement;
    var button = $("#theme-toggle");
    var themeColor = $('meta[name="theme-color"]');

    function syncButton() {
      var dark = root.classList.contains("dark");
      button.setAttribute("aria-pressed", String(dark));
      button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }

    function toggle() {
      var dark = root.classList.toggle("dark");
      syncButton();
      themeColor.content = getComputedStyle(root).getPropertyValue("--paper").trim();
      try { localStorage.setItem("invite-theme", dark ? "dark" : "light"); } catch (error) {}
    }

    syncButton();
    button.hidden = false;
    button.addEventListener("click", function () {
      if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        toggle();
        return;
      }

      var box = button.getBoundingClientRect();
      var x = (box.left + box.width / 2) / window.innerWidth;
      var y = (box.top + box.height / 2) / window.innerHeight;
      root.style.setProperty("--theme-origin", x * 100 + "% " + y * 100 + "%");
      document.startViewTransition(toggle);
    });
  }

  function isTodo(v) {
    return v === undefined || v === null || String(v).trim() === "" || /TODO/i.test(String(v));
  }

  function isHttp(u) {
    return !isTodo(u) && /^https?:\/\//i.test(String(u).trim());
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function bind(key, val) {
    if (val === undefined || val === null || val === "") return;
    $$('[data-bind="' + key + '"]').forEach(function (n) { n.textContent = String(val); });
  }

  function setDisabledLink(node, label) {
    if (!node) return;
    node.removeAttribute("href");
    node.removeAttribute("target");
    node.removeAttribute("rel");
    node.setAttribute("aria-disabled", "true");
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    node.classList.add("is-disabled");
    if (label) node.textContent = label;
    node.addEventListener("click", function (ev) { ev.preventDefault(); });
  }

  function setExternalLink(node, url) {
    if (!node) return;
    node.setAttribute("href", url.trim());
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
    node.removeAttribute("aria-disabled");
    node.removeAttribute("role");
    node.classList.remove("is-disabled");
  }

  /* 1. Hydrate page content from site.config.js */
  function hydrate() {
    var c = cfg.couple || {}, d = cfg.dates || {}, dl = cfg.rsvpDeadline || {}, v = cfg.venue || {};
    [["groom", c.groom], ["bride", c.bride], ["groomCity", c.groomCity], ["brideCity", c.brideCity],
     ["mastheadShort", d.mastheadShort], ["heroDate", d.heroLine], ["footerCheckout", d.footerCheckout],
     ["venueNameHero", v.name], ["venueName", v.name], ["rsvpDeadlineFull", dl.fullText],
     ["stampDay", dl.stampDay], ["stampMonth", dl.stampMonth], ["stampYear", dl.stampYear],
     ["dressCodeNote", cfg.dressCodeNote], ["dressCodeComingSoonText", cfg.dressCodeComingSoonText],
     ["driveUploadNote", cfg.driveUploadNote]]
      .forEach(function (pair) { bind(pair[0], pair[1]); });

    var addr = $("#venue-address");
    if (addr && Array.isArray(v.addressLines)) {
      addr.innerHTML = "";
      v.addressLines.forEach(function (line, i) {
        if (i) addr.appendChild(document.createElement("br"));
        addr.appendChild(document.createTextNode(String(line)));
      });
    }

    function bindLink(node, url, fallback) {
      if (isHttp(url)) { setExternalLink(node, url); return true; }
      setDisabledLink(node, fallback); return false;
    }
    var mapsOk = bindLink($("#btn-maps"), v.googleMapsUrl, "Maps link coming soon");
    var dirOk = bindLink($("#btn-directions"), v.directionsUrl, "Directions coming soon");
    bindLink($("#map-card-link"), v.googleMapsUrl, "Link coming soon");
    bindLink($("#qr-open-link"), v.googleMapsUrl, "Link coming soon");
    if ($("#maps-pending-note")) $("#maps-pending-note").hidden = mapsOk && dirOk;

    var transit = $("#transit-list");
    if (transit) {
      transit.innerHTML = "";
      [["Arrival & check-in", v.arrivalNotes], ["Parking", v.parkingNotes],
       ["Nearest airport", v.nearestAirport], ["Nearest railway station", v.nearestStation]]
        .forEach(function (pair) {
          if (!pair[1]) return;
          var row = el("div", "editorial-list__row");
          row.appendChild(el("dt", "", pair[0]));
          row.appendChild(el("dd", "", pair[1]));
          transit.appendChild(row);
        });
    }

    var contacts = $("#contacts-list");
    if (contacts && Array.isArray(v.localContacts)) {
      contacts.innerHTML = "";
      v.localContacts.forEach(function (ct) {
        var li = el("li", "contact-card");
        li.appendChild(el("p", "contact-card__label", ct.label || "Contact"));
        li.appendChild(el("p", "contact-card__name", ct.name || ""));
        var phone = ct.phone || "", p = el("p", "contact-card__phone");
        if (!isTodo(phone)) {
          var a = el("a", "", phone);
          a.setAttribute("href", "tel:" + String(phone).replace(/[^\d+]/g, ""));
          p.appendChild(a);
        } else p.textContent = phone;
        li.appendChild(p);
        contacts.appendChild(li);
      });
    }

    var dress = $("#dress-code-list"), dressSoon = $("#dress-code-coming-soon");
    var showSoon = cfg.dressCodeComingSoon === true;
    if (dressSoon) dressSoon.hidden = !showSoon;
    if (dress) {
      dress.hidden = showSoon;
      if (!showSoon && Array.isArray(cfg.dressCodes)) {
        dress.innerHTML = "";
        cfg.dressCodes.forEach(function (item) {
          var li = el("li", "dress-item"), head = el("div", "dress-item__head");
          head.appendChild(el("h3", "dress-item__title", item.event || ""));
          head.appendChild(el("span", "dress-item__time", item.dayTime || ""));
          li.appendChild(head);
          li.appendChild(el("p", "dress-item__mood", item.mood || ""));
          if (item.note) li.appendChild(el("p", "dress-item__note", item.note));
          if (Array.isArray(item.swatches) && item.swatches.length) {
            var row = el("div", "swatch-row");
            row.setAttribute("aria-label", "Suggested colour palette");
            item.swatches.forEach(function (hex) {
              var dot = el("span", "swatch");
              dot.style.backgroundColor = hex; dot.title = hex;
              row.appendChild(dot);
            });
            li.appendChild(row);
          }
          dress.appendChild(li);
        });
      }
    }

    var driveOk = bindLink($("#drive-upload-btn"), cfg.DRIVE_UPLOAD_URL, "Link coming soon");
    if ($("#drive-upload-helper")) $("#drive-upload-helper").hidden = driveOk;

    var daysWrap = $("#rsvp-days-list");
    if (daysWrap && Array.isArray(cfg.rsvpDays)) {
      daysWrap.innerHTML = "";
      cfg.rsvpDays.forEach(function (d) {
        var label = el("label", "day-pill-check"), input = el("input");
        input.type = "checkbox"; input.name = "days";
        input.value = d.label + " — " + d.day;
        var mark = el("span", "day-pill-check__box"); mark.setAttribute("aria-hidden", "true");
        label.appendChild(input);
        label.appendChild(mark);
        label.appendChild(el("span", "day-pill-check__name", d.label + " · " + d.day));
        label.appendChild(el("span", "day-pill-check__sub", d.time || ""));
        daysWrap.appendChild(label);
      });
    }
  }

  /* 2. Hero card deck flip reveal (echoing the invitation film) */
  function initCards() {
    var deck = $("[data-card-deck]");
    if (!deck) return;
    var cards = $$(".play-card", deck);
    var flipSound = new Audio("assets/cards/flip.mp3");

    function setFlip(card, up) {
      card.classList.toggle("is-flipped", up);
      card.setAttribute("aria-pressed", up ? "true" : "false");
      var base = card.dataset.cardTitle || "Illustrated wedding playing card";
      card.setAttribute("aria-label", base + (up ? ", face up. Press to turn face down." : ", face down. Press to flip."));
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        card.classList.add("is-entered");
        setFlip(card, !card.classList.contains("is-flipped"));
        flipSound.currentTime = 0;
        flipSound.play().catch(function () { /* The card still flips if audio is blocked. */ });
      });
    });

    deck.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && document.activeElement && document.activeElement.classList.contains("play-card")) {
        setFlip(document.activeElement, false);
        ev.stopPropagation();
      }
    });

    if (reduced) {
      cards.forEach(function (c) { c.classList.add("is-entered"); setFlip(c, true); });
      return;
    }

    ["venue", "queen", "king"].forEach(function (name, i) {
      var card = $('.play-card[data-card="' + name + '"]', deck);
      if (!card) return;
      var t = 180 + i * 320;
      window.setTimeout(function () { card.classList.add("is-entered"); }, t);
      window.setTimeout(function () { setFlip(card, true); }, t + 360);
    });
  }

  /* 3. Shared IntersectionObserver for reveals, petals, album & QR scan */
  function initObserver() {
    var reveals = $$(".reveal"), petals = $("[data-petal-field]"), qr = $("[data-qr-stage]");
    var rail = $(".album-rail");
    if (reduced || typeof window.IntersectionObserver !== "function") {
      reveals.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.target === rail) {
          rail.classList.toggle("in-view", entry.isIntersecting);
        } else if (entry.target === petals) {
          petals.classList.toggle("is-paused", !entry.isIntersecting);
        } else if (entry.target === qr && entry.isIntersecting) {
          qr.classList.add("is-scanning");
          io.unobserve(qr);
        } else if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (n) { io.observe(n); });
    if (petals) io.observe(petals);
    if (qr) io.observe(qr);
    if (rail) io.observe(rail);
  }

  /* 4. RSVP reply card: validation, preview mode & Apps Script POST */
  function initRsvp() {
    var form = $("#rsvp-form");
    if (!form) return;

    var banner = $("#rsvp-preview-banner"), details = $("#attending-details");
    var msgEl = $("#rsvp-message"), msgCount = $("#msg-count");
    var btn = $("#rsvp-submit"), status = $("#rsvp-status"), result = $("#rsvp-result");
    var endpoint = cfg.RSVP_ENDPOINT, preview = !isHttp(endpoint), btnLabel = btn.textContent;

    if (banner) banner.hidden = !preview;

    function syncAttending() {
      var r = $('input[name="attending"]:checked', form);
      var yes = !!(r && r.value === "Joyfully accepts");
      details.hidden = !yes;
      if (!yes) ["days", "side"].forEach(function (k) { setErr(k, ""); });
    }

    function syncCount() {
      if (msgEl && msgCount) msgCount.textContent = msgEl.value.length + " / " + (msgEl.maxLength || 800);
    }

    function setAttr(n, k, v) { if (v === null) n.removeAttribute(k); else n.setAttribute(k, v); }
    function setErr(k, msg, node) {
      var box = $("#err-" + k); if (box) box.textContent = msg;
      if (node) {
        setAttr(node, "aria-invalid", msg ? "true" : null);
        if (msg && box && box.id) node.setAttribute("aria-describedby", box.id);
      }
    }
    var reqKeys = ["name", "phone", "email", "attending", "days", "side"];
    function clearErrs() {
      reqKeys.forEach(function (k) { setErr(k, ""); });
      $$("[aria-invalid]", form).forEach(function (n) { n.removeAttribute("aria-invalid"); });
      status.textContent = "";
    }
    $$('input[name="attending"]', form).forEach(function (r) { r.addEventListener("change", syncAttending); });
    syncAttending();
    if (msgEl) { msgEl.addEventListener("input", syncCount); syncCount(); }
    [["#rsvp-name", "name"], ["#rsvp-phone", "phone"], ["#rsvp-email", "email"]].forEach(function (p) {
      $(p[0]).addEventListener("input", function () { setErr(p[1], "", this); });
    });
    form.addEventListener("change", function (ev) {
      var n = ev.target && ev.target.name;
      if (n === "attending" || n === "days" || n === "side") setErr(n, "");
    });

    function collect() {
      var att = $('input[name="attending"]:checked', form), side = $('input[name="side"]:checked', form);
      var yes = !!(att && att.value === "Joyfully accepts");
      var g = function (id) { return $(id).value.trim(); };
      return {
        website: g("#rsvp-website"), fullName: g("#rsvp-name"), phone: g("#rsvp-phone"), email: g("#rsvp-email"),
        attending: att ? att.value : "",
        days: yes ? $$('input[name="days"]:checked', form).map(function (cb) { return cb.value; }) : [],
        guestCount: yes ? Number($("#rsvp-guests").value) || 1 : 0, otherNames: yes ? g("#rsvp-others") : "",
        side: yes && side ? side.value : "", dietary: yes ? g("#rsvp-diet") : "",
        arrivalDay: yes ? g("#rsvp-arrival") : "", departureDay: yes ? g("#rsvp-departure") : "",
        message: msgEl.value.trim()
      };
    }

    function validate(data) {
      var first = null, count = 0;
      function fail(k, msg, node) {
        count += 1;
        setErr(k, msg, node);
        if (!first && node) first = node;
      }
      if (data.fullName.length < 2) fail("name", "Please enter your full name.", $("#rsvp-name"));
      if (data.phone.replace(/\D/g, "").length < 7) fail("phone", "Please enter a valid phone or WhatsApp number.", $("#rsvp-phone"));
      if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) fail("email", "Check that email or leave it blank.", $("#rsvp-email"));
      if (!data.attending) {
        fail("attending", "Please choose whether you can join us.", $('input[name="attending"]', form));
      } else if (data.attending === "Joyfully accepts") {
        if (!data.days.length) fail("days", "Please select Day 1, Day 2, or both.", $('input[name="days"]', form));
        if (!data.side) fail("side", "Please choose a family side.", $('input[name="side"]', form));
      }
      if (count) {
        status.textContent = count === 1 ? "Please check 1 highlighted detail above." : "Please check " + count + " highlighted details above.";
        if (first && first.focus) first.focus();
        return false;
      }
      return true;
    }

    function summaryBox(data) {
      var box = el("div", "rsvp-result__summary");
      function add(k, v) {
        if (!v) return;
        var p = el("p");
        p.appendChild(el("strong", "", k + ": "));
        p.appendChild(document.createTextNode(v));
        box.appendChild(p);
      }
      add("Name", data.fullName);
      add("Phone / WhatsApp", data.phone);
      add("Response", data.attending);
      if (data.attending === "Joyfully accepts") {
        add("Guests", String(data.guestCount));
        add("Days", data.days.join(", "));
        add("Side", data.side);
        add("Arrival", data.arrivalDay);
        add("Departure", data.departureDay);
      }
      return box;
    }

    function showResult(title, body, opts) {
      opts = opts || {};
      result.innerHTML = "";
      result.classList.toggle("rsvp-result--error", !!opts.error);
      result.appendChild(el("h3", "rsvp-result__title", title));
      result.appendChild(el("p", "rsvp-result__body", body));
      if (opts.summary) result.appendChild(opts.summary);
      if (opts.actions) result.appendChild(opts.actions);
      if (opts.hide) form.hidden = true;
      result.hidden = false;
      result.focus();
    }

    function editBtn(label) {
      var b = el("button", "btn btn--outline", label);
      b.type = "button";
      b.addEventListener("click", function () {
        result.hidden = true;
        form.hidden = false;
        status.textContent = "";
        btn.disabled = false;
        btn.textContent = btnLabel;
      });
      return b;
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      clearErrs();
      var data = collect();
      if (data.website) {
        showResult("Thank you, see you in March", "Your reply has been noted.", { hide: true });
        return;
      }
      if (!validate(data)) return;

      if (preview) {
        var pa = el("div", "rsvp-result__actions");
        pa.appendChild(editBtn("Back to reply card"));
        showResult(
          "Preview mode only",
          "Your reply looks complete, but nothing was sent because RSVP_ENDPOINT in site.config.js is still a placeholder. See apps-script/SETUP.md to connect your Sheet.",
          { summary: summaryBox(data), actions: pa, hide: true }
        );
        return;
      }

      btn.disabled = true;
      btn.textContent = "Sending…";
      status.textContent = "Sending your reply…";

      // Send JSON as text/plain to avoid CORS pre-flight with Google Apps Script
      window.fetch(endpoint.trim(), {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
      })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (j) {
          if (!j || j.ok !== true) throw new Error("Rejected");
          var yes = data.attending === "Joyfully accepts";
          var acts = el("div", "rsvp-result__actions");
          acts.appendChild(editBtn("Send another reply"));
          showResult(
            yes ? "Thank you, see you in March" : "Thank you for letting us know",
            yes
              ? "Your reply has reached the Bhargava and Tayade families. We cannot wait to celebrate with you!"
              : "We will miss you in March — thank you for your warm wishes.",
            { summary: summaryBox(data), actions: acts, hide: true }
          );
          form.reset();
          syncAttending();
          syncCount();
        })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = btnLabel;
          var fb = cfg.rsvpFallback || {}, acts = el("div", "rsvp-result__actions");
          var retry = el("button", "btn btn--primary", "Try again");
          retry.type = "button";
          retry.addEventListener("click", function () { result.hidden = true; btn.focus(); });
          acts.appendChild(retry);

          var msg = "We could not send your reply just now. Please try again";
          if (!isTodo(fb.whatsappDigits)) {
            var digits = String(fb.whatsappDigits).replace(/\D/g, "");
            var text = encodeURIComponent("Hi! RSVP for Mohit & Anushree: " + data.fullName + " (" + data.phone + ") — " + data.attending);
            var wa = el("a", "btn btn--outline", "Send on WhatsApp");
            setExternalLink(wa, "https://wa.me/" + digits + "?text=" + text);
            acts.appendChild(wa);
            msg += " or message us on WhatsApp.";
          } else {
            msg += fb.displayPhone ? " or reach out at " + fb.displayPhone + "." : ".";
          }
          status.textContent = "Could not send reply. Please retry.";
          showResult("Something slipped", msg, { actions: acts, error: true });
        });
    });
  }

  /* 5. Focus-trapping helper shared by Contents drawer and Lightbox */
  function trapTab(ev, root, sel) {
    if (ev.key !== "Tab") return;
    var list = $$(sel, root);
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }

  /* 6. Sticky Contents menu drawer */
  function initDrawer() {
    var toggle = $("#contents-toggle"), drawer = $("#contents-drawer");
    if (!toggle || !drawer) return;
    var links = $$("[data-drawer-link]", drawer);

    function show(on, node, focusTarget) {
      node.hidden = !on;
      document.body.classList.toggle("modal-open", on);
      if (on && focusTarget) focusTarget.focus();
    }
    function open() { toggle.setAttribute("aria-expanded", "true"); show(true, drawer, links[0]); }
    function close(restore) {
      if (drawer.hidden) return;
      toggle.setAttribute("aria-expanded", "false"); show(false, drawer);
      if (restore !== false) toggle.focus();
    }

    toggle.addEventListener("click", function () { drawer.hidden ? open() : close(); });
    $$("[data-close-drawer]", drawer).forEach(function (n) { n.addEventListener("click", function () { close(); }); });
    links.forEach(function (a) { a.addEventListener("click", function () { close(false); }); });
    drawer.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") close();
      else trapTab(ev, drawer, "a[href], button:not([disabled])");
    });
  }

  /* 7. The album and the full-screen viewer share one track and position. */
  function initAlbum() {
    var box = $("#lightbox"), tiles = $$(".gallery-tile");
    if (!box || !tiles.length) return;
    var rail = $(".album-rail"), covers = $(".album-covers", rail);
    var audio = $("#album-audio"), play = $("#album-play"), status = $("#album-status");
    var img = $("#lightbox-img"), cap = $("#lightbox-caption"), ctr = $("#lightbox-counter");
    var closeBtn = $(".lightbox__close", box);
    var idx = -1, touchX = null, song, galleryWarm = false, waitingTimer = null;
    var prefetched = Object.create(null);
    var hits = cfg.albumSoundtrack === "hits";
    $("#album-film-credit").hidden = !hits;
    $("#album-instrumental-credit").hidden = hits;

    function trackUrl(tile) {
      var data = tile.dataset;
      return "assets/music/" + (hits ? "hits/" + data.video : data.track) + ".mp3";
    }
    function prefetchUrl(url) {
      if (!galleryWarm || prefetched[url] || !/^https?:/i.test(window.location.protocol)) return;
      prefetched[url] = true;
      try {
        window.fetch(url, { priority: "low" }).catch(function () { delete prefetched[url]; });
      } catch (err) {
        window.fetch(url).catch(function () { delete prefetched[url]; });
      }
    }
    function warmNeighbors() {
      if (!galleryWarm || idx < 0) return;
      [(idx + 1) % tiles.length, (idx - 1 + tiles.length) % tiles.length].forEach(function (i) {
        prefetchUrl(trackUrl(tiles[i]));
      });
    }
    function clearWaiting() {
      if (waitingTimer) { window.clearTimeout(waitingTimer); waitingTimer = null; }
      if (!audio.error) status.textContent = "";
    }
    function playSong() {
      clearWaiting();
      if (audio.error) audio.load();
      audio.play().catch(function (err) {
        if (err.name !== "AbortError") status.textContent = "Could not play this song. Press play to retry.";
      });
    }
    function syncPlay() {
      rail.classList.toggle("is-playing", !audio.paused);
      play.setAttribute("aria-label", (audio.paused ? "Play " : "Pause ") + song);
    }
    audio.addEventListener("play", syncPlay);
    audio.addEventListener("pause", function () {
      clearWaiting();
      syncPlay();
    });
    audio.addEventListener("waiting", function () {
      if (waitingTimer) return;
      waitingTimer = window.setTimeout(function () {
        waitingTimer = null;
        if (!audio.paused && audio.readyState < 3) status.textContent = "Loading song…";
      }, 250);
    });
    audio.addEventListener("canplay", clearWaiting);
    audio.addEventListener("playing", clearWaiting);
    play.addEventListener("click", function () {
      if (audio.paused) playSong();
      else audio.pause();
    });

    function show(n) {
      var next = (n + tiles.length) % tiles.length;
      if (next === idx) return;
      var playing = !audio.paused, focused = tiles.includes(document.activeElement);
      idx = next;
      tiles.forEach(function (tile, i) {
        var pos = (i - idx + tiles.length) % tiles.length;
        if (pos > tiles.length / 2) pos -= tiles.length;
        tile.hidden = Math.abs(pos) > 3;
        tile.tabIndex = pos ? -1 : 0;
        tile.dataset.slot = pos;
        tile.style.setProperty("--side", Math.sign(pos));
      });
      var active = tiles[idx], data = active.dataset;
      song = hits ? data.hit : data.song;
      $("#album-title").textContent = $(".gallery-tile__caption", active).textContent;
      $("#album-song").textContent = (idx + 1) + " / " + tiles.length + " · " + song;
      if (hits) {
        $("#album-film").textContent = data.film;
        $("#album-film").href = "https://www.youtube.com/watch?v=" + data.video;
      } else {
        $("#album-source").href = "https://incompetech.com/music/royalty-free/index.html?isrc=" + data.track;
      }
      clearWaiting();
      var url = trackUrl(active);
      audio.src = url;
      if (galleryWarm) prefetched[url] = true;
      syncPlay();
      if (playing) playSong();
      else if (galleryWarm) audio.load();
      warmNeighbors();
      if (focused) active.focus({ preventScroll: true });
      if (!box.hidden) updateViewer();
    }
    if (typeof window.IntersectionObserver === "function") {
      var warmObserver = new window.IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        warmObserver.disconnect();
        galleryWarm = true;
        audio.preload = "auto";
        if (audio.paused && audio.readyState === 0) audio.load();
        warmNeighbors();
      }, { rootMargin: "1000px 0px" });
      warmObserver.observe(rail);
    }
    function updateViewer() {
      var painting = $("img", tiles[idx]);
      img.src = painting.src;
      img.alt = painting.alt;
      cap.textContent = $("#album-title").textContent + " · " + song;
      ctr.textContent = (idx + 1) + " / " + tiles.length;
      audio.setAttribute("aria-label", song);
    }
    function open() {
      box.hidden = false;
      document.body.classList.add("modal-open");
      updateViewer();
      closeBtn.focus();
    }
    function close() {
      if (box.hidden) return;
      box.hidden = true; document.body.classList.remove("modal-open");
      tiles[idx].focus({ preventScroll: true });
    }
    show(0);
    var startX = null, dragged = false;
    covers.addEventListener("pointerdown", function (ev) {
      if (!ev.isPrimary || ev.button !== 0) return;
      startX = ev.clientX;
      dragged = false;
      ev.target.setPointerCapture(ev.pointerId);
    });
    covers.addEventListener("pointercancel", function () { startX = null; });
    covers.addEventListener("pointerup", function (ev) {
      if (startX === null || !ev.isPrimary) return;
      var dx = ev.clientX - startX;
      startX = null;
      dragged = Math.abs(dx) > 32;
      if (dragged) show(idx + (dx < 0 ? 1 : -1));
    });
    tiles.forEach(function (tile, i) {
      tile.addEventListener("click", function (ev) {
        if (dragged && ev.detail) return;
        if (i === idx) open();
        else show(i);
      });
    });
    $("#album-prev").addEventListener("click", function () { show(idx - 1); });
    $("#album-next").addEventListener("click", function () { show(idx + 1); });
    rail.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
        ev.preventDefault();
        show(idx + (ev.key === "ArrowRight" ? 1 : -1));
      }
    });
    $$("[data-close-lightbox]", box).forEach(function (n) { n.addEventListener("click", close); });
    $("[data-lightbox-prev]", box).addEventListener("click", function () { show(idx - 1); });
    $("[data-lightbox-next]", box).addEventListener("click", function () { show(idx + 1); });
    box.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") close();
      else if (ev.target === audio) return;
      else if (ev.key === "ArrowLeft") show(idx - 1);
      else if (ev.key === "ArrowRight") show(idx + 1);
      else trapTab(ev, box, "button:not([disabled])");
    });
    box.addEventListener("touchstart", function (ev) {
      touchX = ev.target !== audio && ev.touches.length === 1 ? ev.touches[0].clientX : null;
    }, { passive: true });
    box.addEventListener("touchend", function (ev) {
      if (touchX === null || !ev.changedTouches.length) return;
      var dx = ev.changedTouches[0].clientX - touchX; touchX = null;
      if (Math.abs(dx) > 40) show(dx > 0 ? idx - 1 : idx + 1);
    }, { passive: true });
  }

  /* 8. Looping background score (50% level baked into the MP3 for iOS Safari too) */
  function initBgMusic() {
    var bg = $("#bg-audio"), toggle = $("#music-toggle"), albumAudio = $("#album-audio");
    if (!bg || !toggle) return;

    var userPaused = false, pausedByAlbum = false, started = false, resumeTimer = null;
    var UNLOCK_EVENTS = ["pointerdown", "pointerup", "touchstart", "touchend", "click", "keydown"];

    function sync() {
      var playing = !bg.paused;
      var waiting = !playing && !started && !userPaused && !pausedByAlbum;
      toggle.setAttribute("aria-pressed", String(playing));
      toggle.classList.toggle("is-waiting", waiting);
      toggle.title = playing ? "Mute background music" : (waiting ? "Tap anywhere for background music" : "Play background music");
    }

    function removeUnlock() {
      UNLOCK_EVENTS.forEach(function (evName) {
        document.removeEventListener(evName, unlock);
      });
    }

    function tryPlay() {
      if (userPaused || pausedByAlbum || document.hidden) return;
      if (albumAudio && !albumAudio.paused) return;
      var p = bg.play();
      if (p && typeof p.then === "function") {
        p.then(function () {
          started = true;
          removeUnlock();
          sync();
        }).catch(function () {
          sync();
        });
      }
    }

    function unlock(ev) {
      if (userPaused || pausedByAlbum) { removeUnlock(); sync(); return; }
      if (ev.target && ev.target.closest && ev.target.closest("#music-toggle, #album-play, #album-audio")) return;
      tryPlay();
    }

    bg.addEventListener("play", function () { started = true; removeUnlock(); sync(); });
    bg.addEventListener("pause", sync);
    bg.addEventListener("ended", function () {
      if (!userPaused && !pausedByAlbum) { bg.currentTime = 0; tryPlay(); }
    });

    toggle.hidden = false;
    toggle.addEventListener("click", function () {
      if (bg.paused) {
        userPaused = false;
        pausedByAlbum = false;
        removeUnlock();
        bg.play().then(function () { started = true; sync(); }).catch(sync);
      } else {
        userPaused = true;
        removeUnlock();
        bg.pause();
      }
    });

    if (albumAudio) {
      albumAudio.addEventListener("play", function () {
        if (resumeTimer) { window.clearTimeout(resumeTimer); resumeTimer = null; }
        if (!bg.paused || (started && !userPaused)) {
          pausedByAlbum = true;
          bg.pause();
        }
      });
      function scheduleResume() {
        if (resumeTimer) window.clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(function () {
          resumeTimer = null;
          if (albumAudio.paused && pausedByAlbum) {
            pausedByAlbum = false;
            tryPlay();
          }
        }, 180);
      }
      albumAudio.addEventListener("pause", scheduleResume);
      albumAudio.addEventListener("ended", scheduleResume);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (!bg.paused) bg.pause();
      } else if (!userPaused && !pausedByAlbum) {
        tryPlay();
      }
    });

    window.addEventListener("pageshow", function () {
      if (!userPaused && !pausedByAlbum) tryPlay();
    });

    UNLOCK_EVENTS.forEach(function (evName) {
      document.addEventListener(evName, unlock, { passive: true });
    });

    sync();
    tryPlay();
  }

  /* 9. Living footer night scene: stars, fireworks, lake shimmer & diya glow */
  function initFooterScene() {
    var scene = $(".site-footer__scene");
    var canvas = scene && $(".footer-fx", scene);
    if (!scene || !canvas || reduced || !canvas.getContext) return;

    var ctx = canvas.getContext("2d");
    var mqWide = window.matchMedia("(min-width: 700px)");
    var W = 0, H = 0, dpr = 1, raf = 0, inView = false, lastT = 0, nextLaunch = 0.6;
    var stars = [], embers = [], ripples = [], rockets = [], sparks = [], petals = [];

    var DESKTOP_DIYAS = [[0.313, 0.890], [0.343, 0.912], [0.433, 0.903], [0.631, 0.896], [0.699, 0.894]];
    var MOBILE_DIYAS = [[0.288, 0.912], [0.328, 0.922], [0.411, 0.917], [0.666, 0.915], [0.717, 0.913]];
    var PETAL_COLORS = ["#e0628a", "#cc4c76", "#f0a42b", "#e38122", "#f38ca6"];
    var PALETTES = [
      ["#fff6d6", "#f7d479", "#e9a23b"],
      ["#ffeed2", "#f2be63", "#e0845c"],
      ["#fff2e2", "#f2c68b", "#d98a8f"]
    ];

    // Map normalized painting coordinates through object-fit: cover; object-position: center bottom.
    function mapPoint(nx, ny, wide) {
      var natW = wide ? 1774 : 900;
      var natH = wide ? 887 : 1200;
      var scale = Math.max(W / natW, H / natH);
      var drawW = natW * scale;
      var drawH = natH * scale;
      var offX = (W - drawW) / 2;
      var offY = H - drawH;
      return { x: offX + nx * drawW, y: offY + ny * drawH, scale: scale };
    }

    function seed() {
      var wide = mqWide.matches;
      var skyMax = wide ? 0.56 : 0.72;
      stars = [];
      for (var i = 0; i < 40; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H * skyMax,
          r: 0.7 + Math.random() * 1.45,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.7
        });
      }
      embers = [];
      for (var j = 0; j < 18; j++) {
        embers.push({
          x: Math.random() * W,
          y: H * (0.35 + Math.random() * 0.62),
          vy: 10 + Math.random() * 18,
          r: 0.9 + Math.random() * 1.7,
          phase: Math.random() * Math.PI * 2,
          sway: 6 + Math.random() * 14,
          alpha: 0.35 + Math.random() * 0.5
        });
      }
      ripples = [];
      var yMin = wide ? 0.61 : 0.76, yMax = wide ? 0.88 : 0.895;
      for (var k = 0; k < 24; k++) {
        var bandX = k < 12 ? (0.04 + Math.random() * 0.34) : (0.62 + Math.random() * 0.34);
        ripples.push({
          nx: bandX,
          ny: yMin + Math.random() * (yMax - yMin),
          w: (wide ? 22 : 16) + Math.random() * (wide ? 42 : 24),
          phase: Math.random() * Math.PI * 2,
          speed: 0.9 + Math.random() * 1.4
        });
      }
      petals = [];
      for (var pIdx = 0; pIdx < 16; pIdx++) {
        var side = pIdx % 2 === 0 ? -1 : 1;
        petals.push({
          side: side,
          x: side < 0 ? W * (0.02 + Math.random() * 0.22) : W * (0.76 + Math.random() * 0.22),
          y: H * (0.62 + Math.random() * 0.36),
          vx: side * (-12 - Math.random() * 16),
          vy: -(8 + Math.random() * 12),
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 1.8,
          w: (wide ? 4.5 : 3.5) + Math.random() * (wide ? 3.5 : 2.5),
          phase: Math.random() * Math.PI * 2,
          color: PETAL_COLORS[pIdx % PETAL_COLORS.length]
        });
      }
    }

    function burst(x, y, size) {
      var pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      var count = 38 + Math.floor(Math.random() * 14);
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        var spd = size * (0.48 + Math.random() * 0.85);
        var life = 1.45 + Math.random() * 0.95;
        sparks.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          age: 0, life: life,
          color: pal[i % pal.length],
          r: 1.1 + Math.random() * 1.25,
          trail: [{ x: x, y: y }]
        });
      }
      // Faint core flash reflected on the water below.
      sparks.push({ flash: true, x: x, y: y, age: 0, life: 0.7, size: size * 1.35, color: pal[1] });
    }

    function launchRocket(side) {
      var wide = mqWide.matches;
      var sx = side < 0
        ? W * (wide ? 0.06 + Math.random() * 0.13 : 0.06 + Math.random() * 0.14)
        : W * (wide ? 0.81 + Math.random() * 0.13 : 0.80 + Math.random() * 0.14);
      var targetY = H * (wide ? 0.14 + Math.random() * 0.28 : 0.07 + Math.random() * 0.20);
      var startY = H * (wide ? 0.58 : 0.73);
      rockets.push({
        x: sx, y: startY,
        vx: (Math.random() - 0.5) * 14,
        vy: -((startY - targetY) / (0.85 + Math.random() * 0.3)),
        targetY: targetY,
        size: (wide ? 95 : 64) + Math.random() * (wide ? 45 : 30),
        trail: []
      });
    }

    function resize() {
      var r = scene.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nextW = Math.round(r.width), nextH = Math.round(r.height);
      if (nextW === W && nextH === H) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = nextW;
      H = nextH;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function draw(now) {
      raf = 0;
      if (!inView || document.hidden) return;
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now;
      var t = now / 1000;
      var wide = mqWide.matches;

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      // 1. Twinkling stars in the night sky
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var sa = 0.18 + 0.52 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        ctx.fillStyle = "rgba(255, 236, 190, " + sa.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Shimmering lake water reflections
      for (var k = 0; k < ripples.length; k++) {
        var rp = ripples[k];
        var pt = mapPoint(rp.nx, rp.ny, wide);
        var ra = 0.08 + 0.22 * (0.5 + 0.5 * Math.sin(t * rp.speed + rp.phase));
        var rw = rp.w * (0.85 + 0.25 * Math.sin(t * rp.speed * 0.7 + rp.phase));
        var rx = pt.x + Math.sin(t * 0.5 + rp.phase) * 4;
        ctx.fillStyle = "rgba(247, 206, 118, " + ra.toFixed(3) + ")";
        ctx.fillRect(rx - rw / 2, pt.y, rw, wide ? 1.8 : 1.4);
      }

      // 3. Flickering golden diya halos aligned to the painted lamps
      var diyas = wide ? DESKTOP_DIYAS : MOBILE_DIYAS;
      for (var d = 0; d < diyas.length; d++) {
        var dp = mapPoint(diyas[d][0], diyas[d][1], wide);
        var flick = 0.78 + 0.16 * Math.sin(t * 7.3 + d * 2.1) + 0.08 * Math.sin(t * 13.7 + d * 4.3);
        var rad = (wide ? 28 : 22) * flick;
        var g = ctx.createRadialGradient(dp.x, dp.y, 1, dp.x, dp.y, rad);
        g.addColorStop(0, "rgba(255, 238, 175, " + (0.52 * flick).toFixed(3) + ")");
        g.addColorStop(0.42, "rgba(240, 168, 56, " + (0.24 * flick).toFixed(3) + ")");
        g.addColorStop(1, "rgba(240, 168, 56, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Gently rising golden embers / fireflies
      for (var e = 0; e < embers.length; e++) {
        var em = embers[e];
        em.y -= em.vy * dt;
        if (em.y < H * 0.1) {
          em.y = H * (0.86 + Math.random() * 0.12);
          em.x = Math.random() * W;
        }
        var ex = em.x + Math.sin(t * 0.9 + em.phase) * em.sway;
        var ea = em.alpha * (0.45 + 0.55 * Math.sin(t * 2.4 + em.phase));
        var fadeTop = Math.min(1, Math.max(0, (em.y - H * 0.08) / (H * 0.25)));
        ctx.fillStyle = "rgba(255, 224, 148, " + (ea * fadeTop).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(ex, em.y, em.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Golden firework launches & curved trailing blossoms
      nextLaunch -= dt;
      if (nextLaunch <= 0 && rockets.length < 2) {
        launchRocket(Math.random() < 0.5 ? -1 : 1);
        nextLaunch = 1.55 + Math.random() * 1.45;
      }

      for (var ri = rockets.length - 1; ri >= 0; ri--) {
        var rk = rockets[ri];
        rk.x += rk.vx * dt;
        rk.y += rk.vy * dt;
        rk.trail.push({ x: rk.x, y: rk.y });
        if (rk.trail.length > 10) rk.trail.shift();
        for (var rt = 1; rt < rk.trail.length; rt++) {
          ctx.strokeStyle = "rgba(255, 222, 145, " + (rt / rk.trail.length * 0.45).toFixed(3) + ")";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(rk.trail[rt - 1].x, rk.trail[rt - 1].y);
          ctx.lineTo(rk.trail[rt].x, rk.trail[rt].y);
          ctx.stroke();
        }
        if (rk.y <= rk.targetY) {
          burst(rk.x, rk.y, rk.size);
          rockets.splice(ri, 1);
        }
      }

      for (var si = sparks.length - 1; si >= 0; si--) {
        var sp = sparks[si];
        sp.age += dt;
        if (sp.age >= sp.life) { sparks.splice(si, 1); continue; }
        var p = sp.age / sp.life;
        if (sp.flash) {
          var fa = (1 - p) * (1 - p);
          var fg = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, sp.size * (0.4 + p * 0.6));
          fg.addColorStop(0, "rgba(255, 240, 195, " + (fa * 0.34).toFixed(3) + ")");
          fg.addColorStop(1, "rgba(241, 185, 85, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (0.4 + p * 0.6), 0, Math.PI * 2);
          ctx.fill();
          // Matching soft shimmer reflected strictly within the lake band
          var yTop = mapPoint(0, wide ? 0.60 : 0.75, wide).y;
          var yBot = mapPoint(0, wide ? 0.88 : 0.895, wide).y;
          var rg = ctx.createRadialGradient(sp.x, (yTop + yBot) / 2, 1, sp.x, (yTop + yBot) / 2, sp.size * 0.65);
          rg.addColorStop(0, "rgba(247, 208, 122, " + (fa * 0.24).toFixed(3) + ")");
          rg.addColorStop(1, "rgba(247, 208, 122, 0)");
          ctx.fillStyle = rg;
          ctx.fillRect(sp.x - sp.size * 0.65, yTop, sp.size * 1.3, Math.max(0, yBot - yTop));
          continue;
        }
        sp.vx *= Math.pow(0.28, dt);
        sp.vy = sp.vy * Math.pow(0.32, dt) + 38 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > 13) sp.trail.shift();

        var alpha = Math.pow(1 - p, 1.35) * 0.88;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = sp.r;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (var tr = 0; tr < sp.trail.length; tr++) {
          if (tr === 0) ctx.moveTo(sp.trail[tr].x, sp.trail[tr].y);
          else ctx.lineTo(sp.trail[tr].x, sp.trail[tr].y);
        }
        ctx.stroke();

        ctx.fillStyle = "#fff9e6";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.globalCompositeOperation = "source-over";

      // 6. Delicate bougainvillea & marigold petals drifting off both corners
      for (var pi = 0; pi < petals.length; pi++) {
        var pt = petals[pi];
        pt.x += (pt.vx + Math.sin(t * 1.1 + pt.phase) * 10) * dt;
        pt.y += (pt.vy + Math.cos(t * 0.8 + pt.phase) * 5) * dt;
        pt.rot += pt.vr * dt;
        if (pt.y < H * 0.38 || pt.x < -20 || pt.x > W + 20) {
          pt.x = pt.side < 0 ? W * (0.01 + Math.random() * 0.16) : W * (0.83 + Math.random() * 0.16);
          pt.y = H * (0.82 + Math.random() * 0.17);
        }
        var pAlpha = 0.72 * Math.min(1, Math.max(0, (pt.y - H * 0.38) / (H * 0.22)));
        ctx.save();
        ctx.globalAlpha = pAlpha;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.w, pt.w * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      raf = window.requestAnimationFrame(draw);
    }

    function start() {
      if (!raf && inView && !document.hidden) {
        lastT = 0;
        if (!sparks.length && !rockets.length && W && H) {
          var wide = mqWide.matches;
          burst(W * (wide ? 0.14 : 0.16), H * (wide ? 0.24 : 0.16), wide ? 105 : 68);
          nextLaunch = 0.7;
        }
        raf = window.requestAnimationFrame(draw);
      }
    }

    function stop() {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }

    resize();
    window.addEventListener("resize", resize);
    if (typeof window.IntersectionObserver === "function") {
      new window.IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        scene.classList.toggle("in-view", inView);
        if (inView) { resize(); start(); } else stop();
      }, { threshold: 0.04 }).observe(scene);
    } else {
      inView = true;
      scene.classList.add("in-view");
      start();
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
  }

  /* 10. Open #rsvp directly when arriving via /rsvp or /#rsvp */
  function initDirectRsvp() {
    var target = $("#rsvp");
    if (!target) return;
    function go(instant) {
      if (window.location.hash !== "#rsvp") return;
      $$(".reveal", target).forEach(function (n) { n.classList.add("is-visible"); });
      target.scrollIntoView({ behavior: instant ? "instant" : "smooth", block: "start" });
    }
    if (window.location.hash === "#rsvp") {
      // Run once immediately and once after layout/config hydration so the jump stays accurate.
      go(true);
      window.addEventListener("load", function () { go(true); }, { once: true });
    }
    window.addEventListener("hashchange", function () { go(false); });
  }

  /* 11. Map zoom controls */
  function initMapZoom() {
    var canvas = $("#map-canvas"), zoom = 1;
    function setZoom(z) {
      zoom = Math.max(0.85, Math.min(1.65, Math.round(z * 100) / 100));
      if (canvas) canvas.style.transform = "scale(" + zoom + ")";
    }
    var zi = $("#map-zoom-in"), zo = $("#map-zoom-out"), zr = $("#map-reset");
    if (zi) zi.addEventListener("click", function () { setZoom(zoom + 0.2); });
    if (zo) zo.addEventListener("click", function () { setZoom(zoom - 0.2); });
    if (zr) zr.addEventListener("click", function () { setZoom(1); });
  }

  initThemeToggle();
  hydrate();
  initCards();
  initObserver();
  initRsvp();
  initDrawer();
  initAlbum();
  initBgMusic();
  initFooterScene();
  initDirectRsvp();
  initMapZoom();
})();
