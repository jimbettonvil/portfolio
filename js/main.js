/* Jim Bettonvil – portfolio: kleine interacties, geen afhankelijkheden */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- projectpagina: projectnaam in de Next-knop grijs (#7A7A7A) ---------- */
  $$(".pfoot .knop.right .roll__in").forEach(function (r) {
    var t = r.getAttribute("data-t") || r.textContent;
    var m = t.match(/^(Next:\s*)(.+)$/);
    if (!m) return;
    var mk = function (cls) {
      var s = document.createElement("span"); s.className = cls;
      s.appendChild(document.createTextNode(m[1]));
      var n = document.createElement("span"); n.className = "nx-n"; n.textContent = m[2];
      s.appendChild(n); return s;
    };
    r.textContent = ""; r.classList.add("nx");
    r.appendChild(mk("nx-a"));
    var b = mk("nx-b"); b.setAttribute("aria-hidden", "true"); r.appendChild(b);
  });

  /* ---------- menu: sociale links boven de naam ---------- */
  $$(".nav__row").forEach(function (row) {
    if (row.querySelector(".nav__social")) return;
    var box = document.createElement("div"); box.className = "nav__social";
    [["Instagram", "https://www.instagram.com/"], ["LinkedIn", "https://www.linkedin.com/"]].forEach(function (s) {
      var a = document.createElement("a"); a.className = "rolllink"; a.href = s[1];
      a.setAttribute("data-social", s[0]); a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<span class="roll"><span class="roll__in" data-t="' + s[0] + '">' + s[0] + '</span></span>';
      box.appendChild(a);
    });
    row.appendChild(box);
  });

  /* ---------- instellingen (e-mail + sociale links) uit js/config.js ---------- */
  var cfg = window.SITE_CONFIG || {};
  var PLACEHOLDER = "jouw-email@voorbeeld.nl";
  if (cfg.email && cfg.email !== PLACEHOLDER) {
    $$("a[href*='" + PLACEHOLDER + "']").forEach(function (a) {
      a.setAttribute("href", a.getAttribute("href").split(PLACEHOLDER).join(cfg.email));
      $$(".roll__in", a).forEach(function (r) { r.textContent = cfg.email; r.setAttribute("data-t", cfg.email); });
      if (!$(".roll__in", a) && a.textContent.indexOf(PLACEHOLDER) > -1) a.textContent = cfg.email;
    });
  }
  if (cfg.social) {
    $$("a[data-social]").forEach(function (a) {
      var u = cfg.social[a.getAttribute("data-social")];
      if (u) a.setAttribute("href", u);
    });
  }

  /* ---------- menu ---------- */
  var nav = $("[data-nav]");
  if (nav) {
    var plus = $(".nav__plus", nav);
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      plus.setAttribute("aria-expanded", open ? "true" : "false");
    };
    plus.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target)) setOpen(false); });
  }

  /* ---------- laadscherm projectpagina ---------- */
  var loader = $("[data-loader]");
  if (loader) {
    document.body.classList.add("no-scroll");
    setTimeout(function () {
      loader.classList.add("done");
      document.body.classList.remove("no-scroll");
    }, 1900);
    setTimeout(function () { loader.style.display = "none"; }, 3100);
  }

  /* ---------- about-overlay projectpagina ---------- */
  var ov = $("[data-about]");
  if (ov) {
    var openBtn = $("[data-about-open]");
    var closeBtn = $("[data-about-close]");
    var toggle = function (open) {
      ov.classList.toggle("open", open);
      document.body.classList.toggle("no-scroll", open);
    };
    if (openBtn) openBtn.addEventListener("click", function () { toggle(true); });
    if (closeBtn) closeBtn.addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  }

  /* ---------- scroll-reveal ---------- */
  var rv = $$(".rv");
  if (rv.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- footer: beelden komen om de beurt tevoorschijn ---------- */
  var fp = $$(".footer__pics > div");
  if (fp.length) {
    var fcur = 0, fhover = false, ftimer = null;
    var show = function (i) { fcur = i; fp.forEach(function (d, k) { d.classList.toggle("on", k === i); }); };
    show(0);
    var ftick = function () { if (!fhover) show((fcur + 1) % fp.length); };
    var fstart = function () { if (!ftimer) ftimer = setInterval(ftick, 1800); };
    var fstop = function () { clearInterval(ftimer); ftimer = null; };
    var ffoot = $(".footer");
    if ("IntersectionObserver" in window && ffoot) {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting) fstart(); else fstop(); }, { threshold: 0.1 }).observe(ffoot);
    } else { fstart(); }
    $$("[data-fimg]").forEach(function (a) {
      a.addEventListener("mouseenter", function () { fhover = true; show(parseInt(a.getAttribute("data-fimg"), 10)); });
      a.addEventListener("mouseleave", function () { fhover = false; });
    });
  }

  /* ---------- home: wisselwoord ---------- */
  var swap = $("[data-swap]");
  if (swap) {
    var words = $$("span", swap);
    var cur = 0;
    var fit = function () {
      var w = words[cur].getBoundingClientRect().width;
      swap.style.width = w + "px";
    };
    words.forEach(function (w) { w.style.position = "absolute"; });
    // meet breedtes via tijdelijke inline weergave
    var measure = function () {
      words.forEach(function (w) { w.style.position = "static"; w.style.display = "inline-block"; });
      var ws = words.map(function (w) { return w.getBoundingClientRect().width; });
      words.forEach(function (w) { w.style.position = ""; w.style.display = ""; });
      return ws;
    };
    var widths = measure();
    var apply = function () { swap.style.width = widths[cur] + "px"; };
    words[0].classList.add("on"); apply();
    window.addEventListener("resize", function () { widths = measure(); apply(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { widths = measure(); apply(); });
    setInterval(function () {
      words[cur].classList.remove("on");
      cur = (cur + 1) % words.length;
      apply();
      words[cur].classList.add("on");
    }, 2300);
  }

  /* ---------- works: filter ---------- */
  var filters = $$("[data-filter]");
  if (filters.length) {
    var items = $$("[data-cat]");
    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        filters.forEach(function (x) { x.classList.toggle("on", x === b); });
        items.forEach(function (it) {
          var show = f === "all" || it.getAttribute("data-cat") === f;
          it.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---------- about ---------- */
  var heroSwap = $("[data-hero-swap]");
  if (heroSwap) {
    var its = $$(".it", heroSwap), hi = 0;
    its[0].classList.add("on");
    setInterval(function () {
      its[hi].classList.remove("on"); hi = (hi + 1) % its.length; its[hi].classList.add("on");
    }, 2600);
  }

  var werk = $("[data-werk]");
  if (werk) {
    var steps = $$("[data-step]", werk), pics = $$("[data-pic]", werk), panes = $$("[data-pane]", werk);
    var go = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
      pics.forEach(function (s, k) { s.classList.toggle("on", k === i); });
      panes.forEach(function (s, k) { s.classList.toggle("on", k === i); });
    };
    steps.forEach(function (s, k) { s.addEventListener("click", function () { go(k); }); });
    go(0);
  }

  var ankers = $("[data-ankers]");
  if (ankers) {
    var links = $$("a[data-anchor]", ankers);
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute("data-anchor")); });
    var footer = $(".footer");
    var onScroll = function () {
      var y = window.innerHeight * 0.5, active = 0;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < y) active = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === active); });
      if (footer) ankers.classList.toggle("is-off", footer.getBoundingClientRect().top < window.innerHeight - 80);
    };
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = document.getElementById(a.getAttribute("data-anchor"));
        if (t) { e.preventDefault(); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 60, behavior: "smooth" }); }
      });
    });
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- archive: sleepbaar canvas ---------- */
  var arch = $("[data-archive]");
  if (arch) {
    var canvas = $(".archive__canvas", arch);
    /* oneindig: het canvas wordt 2x2 herhaald en de positie loopt rond */
    var tiles = [canvas]; canvas._o = [0, 0];
    [[1, 0], [0, 1], [1, 1]].forEach(function (o) {
      var c = canvas.cloneNode(true); c.setAttribute("aria-hidden", "true"); c._o = o;
      arch.appendChild(c); tiles.push(c);
    });
    var cw = function () { return canvas.offsetWidth; };
    var ch = function () { return canvas.offsetHeight; };
    var x = 0, y = 0, vx = 0, vy = 0, dragging = false, lx = 0, ly = 0, raf = 0;
    var wrap = function () {
      var w = cw(), h = ch(); if (!w || !h) return;
      x = x % w; if (x > 0) x -= w;
      y = y % h; if (y > 0) y -= h;
    };
    var paint = function () {
      wrap(); var w = cw(), h = ch();
      tiles.forEach(function (t) { t.style.transform = "translate3d(" + (x + t._o[0] * w) + "px," + (y + t._o[1] * h) + "px,0)"; });
    };
    // startpositie: midden van het canvas
    x = -cw() / 2; y = -ch() / 2; paint();
    window.addEventListener("resize", paint);
    var loop = function () {
      if (dragging) return;
      x += vx; y += vy; vx *= 0.93; vy *= 0.93; paint();
      if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) raf = requestAnimationFrame(loop);
    };
    arch.addEventListener("pointerdown", function (e) {
      dragging = true; arch.classList.add("drag"); lx = e.clientX; ly = e.clientY; vx = vy = 0;
      cancelAnimationFrame(raf); arch.setPointerCapture(e.pointerId);
    });
    arch.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      x += dx; y += dy; vx = dx; vy = dy; paint();
    });
    var end = function () { if (!dragging) return; dragging = false; arch.classList.remove("drag"); raf = requestAnimationFrame(loop); };
    arch.addEventListener("pointerup", end); arch.addEventListener("pointercancel", end);
    arch.addEventListener("wheel", function (e) {
      e.preventDefault(); cancelAnimationFrame(raf); x -= e.deltaX; y -= e.deltaY; paint();
    }, { passive: false });
    var hint = $(".archive__hint");
    if (hint) setTimeout(function () { hint.style.transition = "opacity 1s"; hint.style.opacity = "0"; }, 4500);
  }
})();
/* Vercel Web Analytics */
(function(){window.va=window.va||function(){(window.va.q=window.va.q||[]).push(arguments);};var s=document.createElement("script");s.defer=true;s.src="/_vercel/insights/script.js";document.head.appendChild(s);})();

/* ---------- mini-speler (homepage, linksonder): bestuurt de Spotify-embed ---------- */
(function () {
  "use strict";
  if (!document.querySelector(".home__hero")) return;
  var PLAYLIST = "1NJTCuY3qobs1vjkfDzCPF";
  var URI = "spotify:playlist:" + PLAYLIST;
  var LINK = "https://open.spotify.com/playlist/" + PLAYLIST;
  var I = {
    note: '<svg viewBox="0 0 24 24"><path d="M9 17.5V6.2l9-2v11.3a2.7 2.7 0 1 1-1.6-2.5V7.3L10.6 8.6v8.9A2.7 2.7 0 1 1 9 17.5z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zM20 6v12L9.5 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM4 6l10.5 6L4 18z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4zm11.2-1.6a5 5 0 0 1 0 8.2l-1-1.4a3.3 3.3 0 0 0 0-5.4l1-1.4zm2.2-2.2a8 8 0 0 1 0 12.6l-1-1.5a6.2 6.2 0 0 0 0-9.6l1-1.5z"/></svg>',
    x: '<svg viewBox="0 0 12 12"><path d="M3.2 3.2l5.6 5.6M8.8 3.2L3.2 8.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>'
  };
  var root = document.createElement("div");
  root.className = "mini";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Mini-speler");
  root.innerHTML =
    '<div class="mini__pill">' +
      '<button type="button" class="mini__x" data-a="close" aria-label="Speler sluiten (wordt klein in het hoekje)" title="Sluiten">' + I.x + '</button>' +
      '<button type="button" class="mini__cover" data-a="play" aria-label="Afspelen of pauzeren"><span class="mini__icon">' + I.note + '</span></button>' +
      '<div class="mini__txt"><span class="mini__title" data-titlebox><span data-title>swag - jim</span></span><span class="mini__sub" data-note>Klik om af te spelen</span></div>' +
      '<div class="mini__ctl">' +
        '<button type="button" class="mini__b" data-a="prev" aria-label="Terug naar begin van het nummer, ingedrukt houden om terug te spoelen" title="Begin van nummer / ingedrukt houden = terugspoelen">' + I.prev + '</button>' +
        '<button type="button" class="mini__b mini__b--play" data-a="play" data-pp aria-label="Afspelen of pauzeren">' + I.play + '</button>' +
        '<button type="button" class="mini__b" data-a="next" aria-label="Volgend nummer, ingedrukt houden om vooruit te spoelen" title="Volgend nummer / ingedrukt houden = vooruitspoelen">' + I.next + '</button>' +
        '<a class="mini__b" href="' + LINK + '" target="_blank" rel="noopener" aria-label="Open de playlist in Spotify" title="Open in Spotify (daar kun je ook het volume regelen)">' + I.vol + '</a>' +
      '</div>' +
      '<button type="button" class="mini__seek" data-seek aria-label="Spoel naar een andere plek in het nummer"><span class="mini__bar"><i data-bar></i></span></button>' +
    '</div>' +
    '<button type="button" class="mini__fab" data-a="open" aria-label="Speler openen" title="Muziek">' + I.note + '</button>' +
    '<div class="mini__embed" aria-hidden="true"><div data-embed></div></div>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var elTitle = $("[data-title]"), elTitleBox = $("[data-titlebox]");
  var elBar = $("[data-bar]"), elNote = $("[data-note]"), elPP = $("[data-pp]"), elSeek = $("[data-seek]"), elIcon = $(".mini__icon");

  var ctl = null, ready = false, wantPlay = false, loading = false;
  var playing = false, pos = 0, dur = 0, stamp = 0, curUri = "", held = false;
  var titles = {}, arts = {}, artUrl = "", min = false, meta = {}, curArtist = "", lastDur = 0;
  try { min = sessionStorage.getItem("mini-min") === "1"; } catch (e) {}
  root.classList.toggle("is-min", min);

  var setTitle = function (t) {
    elTitle.textContent = t;
    elTitleBox.classList.remove("is-long");
    if (elTitle.offsetWidth > elTitleBox.clientWidth + 2) elTitleBox.classList.add("is-long");
  };
  var setArt = function (url) {
    artUrl = url || "";
    if (!url) { elIcon.style.backgroundImage = ""; root.classList.remove("has-art"); return; }
    // probeer de hoes via de eerste link, en anders via het klassieke Spotify-beeldadres
    var hash = url.split("?")[0].split("/").pop();
    var list = ["https://i.scdn.co/image/" + hash, "https://image-cdn-ak.spotifycdn.com/image/" + hash, url];
    var tryNext = function (i) {
      if (i >= list.length || artUrl !== url) return;
      var im = new Image();
      im.onload = function () {
        if (artUrl !== url) return;
        elIcon.style.backgroundImage = 'url("' + list[i] + '")';
        root.classList.add("has-art");
      };
      im.onerror = function () { tryNext(i + 1); };
      im.src = list[i];
    };
    tryNext(0);
  };
  var render = function () {
    var p = playing ? pos + (Date.now() - stamp) : pos;
    if (dur && p > dur) p = dur;
    elBar.style.width = dur ? Math.min(100, p / dur * 100) + "%" : "0%";
    root.classList.toggle("is-playing", playing);
    elPP.innerHTML = playing ? I.pause : I.play;
  };
  setInterval(render, 250);

  var lookupTitle = function (uri) {
    var id = (uri || "").split(":")[2];
    curArtist = "";
    if (id && meta[id]) { curArtist = meta[id].artist; setTitle(meta[id].title); setArt(meta[id].art); status(); return; }
    setArt(id ? arts[id] || "" : "");
    if (!id || (uri.split(":")[1] !== "track")) return;
    if (titles[id]) { setTitle(titles[id]); return; }
    try {
      var q = "?url=" + encodeURIComponent("https://open.spotify.com/track/" + id);
      fetch("https://open.spotify.com/oembed" + q)
        .then(function (r) { if (!r.ok) throw new Error("oembed"); return r.json(); })
        .catch(function () { return fetch("https://embed.spotify.com/oembed/" + q).then(function (r) { return r.json(); }); })
        .then(function (j) {
          if (!j) return;
          if (j.thumbnail_url) arts[id] = j.thumbnail_url;
          if (j.title) { titles[id] = j.title; if (curUri === uri) setTitle(j.title); }
          if (curUri === uri && arts[id]) setArt(arts[id]);
        })
        .catch(function () { if (curUri === uri && elTitle.textContent === "…") setTitle("swag - jim"); });
    } catch (e) {}
  };

  // titels, artiesten en hoezen staan op de eigen site (data/playlist.json), zodat blokkades bij Spotify dit niet kunnen verstoren
  var status = function () {
    var pv = dur && dur <= 31000;
    elNote.textContent = (pv ? "Preview · " : "") + (curArtist || (playing ? "swag - jim" : "Gepauzeerd"));
  };
  var guess = function (ms) {
    var best = "", bd = 1600;
    for (var k in meta) { var dd = Math.abs(meta[k].sec * 1000 - ms); if (dd < bd) { bd = dd; best = k; } }
    return best;
  };
  try {
    fetch("/data/playlist.json").then(function (r) { return r.json(); }).then(function (j) {
      (j.t || []).forEach(function (t) { meta[t[0]] = { title: t[1], artist: t[2], art: "https://i.scdn.co/image/" + j.i + t[3], sec: t[4] }; });
      if (curUri) lookupTitle(curUri);
    }).catch(function () {});
  } catch (e) {}

  var onUpdate = function (e) {
    var d = (e && e.data) || {};
    pos = d.position || 0; dur = d.duration || dur; stamp = Date.now();
    playing = !d.isPaused;
    var u = d.playingURI;
    if (!u && d.duration && d.duration !== lastDur) { var g = guess(d.duration); if (g) u = "spotify:track:" + g; }
    if (d.duration) lastDur = d.duration;
    if (u && u !== curUri) { curUri = u; setTitle("…"); lookupTitle(curUri); }
    status();
    render();
  };

  var load = function () {
    if (loading) return; loading = true;
    window.onSpotifyIframeApiReady = function (api) {
      api.createController($("[data-embed]"), { uri: URI, width: 300, height: 152 }, function (c) {
        ctl = c;
        c.addListener("ready", function () { ready = true; if (wantPlay) { wantPlay = false; c.play(); } });
        c.addListener("playback_update", onUpdate);
        c.addListener("playback_started", function (e) {
          var u = e && e.data && e.data.playingURI;
          if (u && u !== curUri) { curUri = u; setTitle("…"); lookupTitle(u); }
        });
      });
    };
    var s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1"; s.async = true;
    document.body.appendChild(s);
  };

  // kruisje = muziek stoppen en de speler klein maken in het hoekje; klik op het bolletje = weer open
  var setMin = function (v) {
    min = v;
    root.classList.toggle("is-min", v);
    try { sessionStorage.setItem("mini-min", v ? "1" : "0"); } catch (e) {}
    if (v) {
      wantPlay = false;
      if (ctl && ready && playing) ctl.pause();
    } else {
      load();
    }
  };

  var act = {
    play: function () {
      if (!ctl || !ready) { wantPlay = true; elNote.textContent = "Laden…"; load(); return; }
      ctl.togglePlay();
    },
    next: function () {
      if (!ctl || !ready) { act.play(); return; }
      if (dur > 1500) { ctl.seek(Math.max(0, Math.floor(dur / 1000) - 1)); if (!playing) ctl.resume(); }
      else ctl.resume();
    },
    prev: function () {
      if (!ctl || !ready) { act.play(); return; }
      ctl.seek(0); if (!playing) ctl.resume();
    },
    close: function () { setMin(true); },
    open: function () { setMin(false); }
  };

  // klik = actie, ingedrukt houden op vorige/volgende = spoelen
  var holdTimer = null, holdInt = null;
  var stopHold = function () { clearTimeout(holdTimer); clearInterval(holdInt); holdTimer = holdInt = null; };
  root.addEventListener("pointerdown", function (e) {
    var b = e.target.closest("[data-a='prev'],[data-a='next']");
    if (!b || !ctl || !ready) return;
    held = false;
    var dir = b.getAttribute("data-a") === "next" ? 1 : -1;
    holdTimer = setTimeout(function () {
      held = true;
      holdInt = setInterval(function () {
        var p = playing ? pos + (Date.now() - stamp) : pos;
        var np = Math.max(0, Math.min(dur - 1500, p + dir * 7000));
        pos = np; stamp = Date.now();
        ctl.seek(Math.floor(np / 1000)); render();
      }, 450);
    }, 450);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { root.addEventListener(n, stopHold); });
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]");
    if (!b) return;
    if (held) { held = false; return; }
    var a = b.getAttribute("data-a");
    if (act[a]) act[a]();
  });

  // klikken op de voortgangsbalk = naar die plek in het nummer springen
  elSeek.addEventListener("click", function (e) {
    if (!ctl || !ready || !dur) return;
    var r = elSeek.getBoundingClientRect();
    var f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    var s = Math.min(Math.floor(dur / 1000) - 1, Math.floor(dur * f / 1000));
    pos = s * 1000; stamp = Date.now();
    ctl.seek(Math.max(0, s)); if (!playing) ctl.resume();
    render();
  });

  // alvast laden zodat de eerste klik meteen muziek geeft (niet als de speler klein staat)
  var warm = function () { if (!min) load(); };
  if (document.readyState === "complete") setTimeout(warm, 600);
  else window.addEventListener("load", function () { setTimeout(warm, 600); });
})();

/* liquid glass header: lichtbreking aan de randen (Chromium: Chrome, Edge) */
(function () {
  try {
    var b = navigator.userAgentData && navigator.userAgentData.brands;
    var ok = b && b.some(function (x) { return x.brand === "Chromium"; });
    if (!ok || matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    var map = '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="54" viewBox="0 0 560 54" preserveAspectRatio="none"><defs>' +
      '<linearGradient id="r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f00"/><stop offset=".05" stop-color="#800"/><stop offset=".95" stop-color="#800"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset=".2" stop-color="#080"/><stop offset=".8" stop-color="#080"/><stop offset="1" stop-color="#000"/></linearGradient></defs>' +
      '<rect width="560" height="54" fill="#000"/><rect width="560" height="54" fill="url(#r)"/><rect width="560" height="54" fill="url(#g)" style="mix-blend-mode:screen"/></svg>';
    var NS = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true");
    s.style.cssText = "position:absolute;pointer-events:none";
    s.innerHTML = '<defs><filter id="lg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      '<feImage href="data:image/svg+xml;utf8,' + encodeURIComponent(map) + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feGaussianBlur in="d" stdDeviation="1"/></filter></defs>';
    document.body.appendChild(s);
    document.documentElement.classList.add("lg");
  } catch (e) {}
})();
