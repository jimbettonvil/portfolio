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

  /* ---------- e-mailadres: klik kopieert het adres (overal waar het adres zichtbaar staat) ---------- */
  var mail = cfg.email && cfg.email !== PLACEHOLDER ? cfg.email : "";
  if (mail) {
    var copyText = function (txt) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt);
      return new Promise(function (ok, no) {
        var ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.appendChild(ta); ta.select();
        var done = false; try { done = document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta); done ? ok() : no();
      });
    };
    $$("a[href^='mailto:']").forEach(function (a) {
      if (a.textContent.replace(/\s+/g, "").indexOf(mail) !== 0) return; /* knoppen als Stage/Freelance blijven een mail openen */
      a.setAttribute("title", "Kopieer e-mailadres");
      var inn = $(".roll__in", a), timer = 0;
      a.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        copyText(mail).then(function () {
          var w = a.offsetWidth; a.style.minWidth = w + "px";
          var set = function (t) { if (inn) { inn.textContent = t; inn.setAttribute("data-t", t); } else a.textContent = t; };
          set("Gekopieerd");
          clearTimeout(timer);
          timer = setTimeout(function () { set(mail); a.style.minWidth = ""; }, 1600);
        }, function () { window.location.href = a.getAttribute("href"); });
      });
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

  /* ---------- home: wisselwoord (wordt getypt) ---------- */
  var swap = $("[data-swap]");
  if (swap) {
    var words = $$("span", swap);
    var texts = words.map(function (w) { return w.textContent; });
    var cur = 0;
    words.forEach(function (w) { w.style.position = "absolute"; });
    var fit = function () { swap.style.width = Math.ceil(words[cur].getBoundingClientRect().width) + "px"; };
    var typeTo = function (n) { words[cur].textContent = texts[cur].slice(0, n); fit(); };
    words[0].classList.add("on"); fit();
    window.addEventListener("resize", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    var rest = function () { swap.classList.remove("is-typing"); setTimeout(erase, 2000); };
    var erase = function () {
      swap.classList.add("is-typing");
      var n = texts[cur].length;
      var step = function () {
        if (n > 0) { n--; typeTo(n); setTimeout(step, 50); }
        else { setTimeout(next, 220); }
      };
      step();
    };
    var bag = [];
    var pick = function () {
      if (!bag.length) {
        for (var k = 0; k < words.length; k++) if (k !== cur) bag.push(k);
        for (var k = bag.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var t = bag[k]; bag[k] = bag[j]; bag[j] = t; }
      }
      return bag.pop();
    };
    var next = function () {
      words[cur].classList.remove("on");
      cur = pick();
      words[cur].textContent = "";
      words[cur].classList.add("on");
      fit();
      var m = 0;
      var type = function () {
        m++; typeTo(m);
        if (m < texts[cur].length) setTimeout(type, 70 + Math.random() * 60);
        else rest();
      };
      setTimeout(type, 180);
    };
    setTimeout(rest, 300);
  }

  /* ---------- works: filter ---------- */
  var filters = $$("[data-filter]");
  if (filters.length) {
    var items = $$("[data-cat]");
    /* grote titel volgt het gekozen filter: Magazine, Website, ... (All = Works) */
    var wTitle = $(".works__title"), wBase = wTitle ? wTitle.textContent : "", wLabel = wBase;
    if (wTitle) wTitle.style.whiteSpace = "nowrap";
    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        filters.forEach(function (x) { x.classList.toggle("on", x === b); });
        if (wTitle) {
          var lab = f === "all" ? wBase : (($(".roll__in", b) || b).getAttribute("data-t") || b.textContent.trim());
          if (lab !== wLabel) {
            wLabel = lab; wTitle.style.transition = "opacity .15s"; wTitle.style.opacity = "0";
            setTimeout(function () { wTitle.textContent = wLabel; wTitle.style.opacity = "1"; }, 160);
          }
        }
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
    /* muis naar een rand of hoek: het canvas schuift zachtjes mee, zodat duidelijk is dat je rond kunt kijken */
    if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var edgeTx = 0, edgeTy = 0, edgeVx = 0, edgeVy = 0, edgeRaf = 0, edgeLast = 0;
      var edgeZone = function (p, size) {
        var z = Math.min(size * 0.24, 280);
        if (p < z) return -(1 - p / z);
        if (p > size - z) return 1 - (size - p) / z;
        return 0;
      };
      var edgeFrame = function (now) {
        var dt = Math.min(0.05, Math.max(0.001, (now - edgeLast) / 1000)); edgeLast = now;
        var k = 1 - Math.exp(-dt * 5);
        edgeVx += (edgeTx - edgeVx) * k; edgeVy += (edgeTy - edgeVy) * k;
        if (!dragging) { x -= edgeVx * dt; y -= edgeVy * dt; paint(); }
        if (Math.abs(edgeVx) > 1 || Math.abs(edgeVy) > 1 || edgeTx || edgeTy) edgeRaf = requestAnimationFrame(edgeFrame); else edgeRaf = 0;
      };
      var edgeSet = function (tx, ty) {
        edgeTx = tx; edgeTy = ty;
        if (!edgeRaf && (tx || ty)) { edgeLast = performance.now(); edgeRaf = requestAnimationFrame(edgeFrame); }
      };
      document.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse" || dragging) { edgeSet(0, 0); return; }
        if (e.target.closest && e.target.closest(".nav, header")) { edgeSet(0, 0); return; }
        var a = edgeZone(e.clientX, window.innerWidth), b = edgeZone(e.clientY, window.innerHeight);
        var s = 1000;
        edgeSet(a * Math.abs(a) * s, b * Math.abs(b) * s);
      });
      document.documentElement.addEventListener("mouseleave", function () { edgeSet(0, 0); });
      window.addEventListener("blur", function () { edgeSet(0, 0); });
    }
    var hint = $(".archive__hint");
    if (hint) setTimeout(function () { hint.style.transition = "opacity 1s"; hint.style.opacity = "0"; }, 4500);
  }
})();
/* Vercel Web Analytics */
(function(){window.va=window.va||function(){(window.va.q=window.va.q||[]).push(arguments);};var s=document.createElement("script");s.defer=true;s.src="/_vercel/insights/script.js";document.head.appendChild(s);})();

/* liquid glass: lichtbreking aan de randen van de balk en het dropdown-paneel (Chromium: Chrome, Edge) */
(function () {
  try {
    var b = navigator.userAgentData && navigator.userAgentData.brands;
    var ok = b && b.some(function (x) { return x.brand === "Chromium"; });
    if (!ok || matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    var map = function (h, v) {
      return '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="54" viewBox="0 0 560 54" preserveAspectRatio="none"><defs>' +
        '<linearGradient id="r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f00"/><stop offset="' + h + '" stop-color="#800"/><stop offset="' + (1 - h) + '" stop-color="#800"/><stop offset="1" stop-color="#000"/></linearGradient>' +
        '<linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="' + v + '" stop-color="#080"/><stop offset="' + (1 - v) + '" stop-color="#080"/><stop offset="1" stop-color="#000"/></linearGradient></defs>' +
        '<rect width="560" height="54" fill="#000"/><rect width="560" height="54" fill="url(#r)"/><rect width="560" height="54" fill="url(#g)" style="mix-blend-mode:screen"/></svg>';
    };
    var filter = function (id, h, v) {
      return '<filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
        '<feImage href="data:image/svg+xml;utf8,' + encodeURIComponent(map(h, v)) + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
        '<feGaussianBlur in="d" stdDeviation="1"/></filter>';
    };
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true");
    s.style.cssText = "position:absolute;pointer-events:none";
    s.innerHTML = "<defs>" + filter("lg", 0.05, 0.2) + filter("lgp", 0.035, 0.09) + "</defs>";
    document.body.appendChild(s);
    document.documentElement.classList.add("lg");
  } catch (e) {}
})();

/* ---------- smooth scroll (zachte, uitlopende scroll met het muiswiel) ---------- */
(function () {
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  if (mq("(prefers-reduced-motion: reduce)") || !mq("(hover: hover) and (pointer: fine)")) return;
  if (document.body.classList.contains("page-archive")) return;
  var root = document.documentElement;
  var cur = window.scrollY, target = cur, raf = 0, last = 0;
  var max = function () { return Math.max(0, root.scrollHeight - window.innerHeight); };
  var stop = function () { raf = 0; root.style.scrollBehavior = ""; };
  var frame = function (now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    cur += (target - cur) * (1 - Math.exp(-dt * 8));
    if (Math.abs(target - cur) < 0.5) cur = target;
    window.scrollTo({ top: cur, behavior: "instant" });
    if (cur === target) stop(); else raf = requestAnimationFrame(frame);
  };
  window.addEventListener("wheel", function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;
    if (document.body.classList.contains("no-scroll")) return;
    if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (!raf) { cur = target = window.scrollY; }
    target = Math.min(max(), Math.max(0, target + d));
    if (!raf) { last = performance.now(); root.style.scrollBehavior = "auto"; raf = requestAnimationFrame(frame); }
  }, { passive: false });
  window.addEventListener("scroll", function () { if (!raf) { cur = target = window.scrollY; } }, { passive: true });
})();

/* ---------- footer: past altijd precies in beeld (desktop) ---------- */
(function () {
  var f = document.querySelector(".footer");
  if (!f || !window.matchMedia) return;
  var mq = window.matchMedia("(min-width: 900px)");
  var stage = null;
  var apply = function () {
    if (!mq.matches) {
      if (stage) {
        while (stage.firstChild) f.insertBefore(stage.firstChild, stage);
        f.removeChild(stage); stage = null;
      }
      return;
    }
    if (!stage) {
      stage = document.createElement("div");
      stage.className = "footer__stage";
      while (f.firstChild) stage.appendChild(f.firstChild);
      f.appendChild(stage);
    }
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    var h = window.innerHeight;
    var s = Math.min(1, h / (67.5 * rem));
    stage.style.transformOrigin = "0 0";
    stage.style.width = (100 / s) + "%";
    stage.style.height = (h / s) + "px";
    stage.style.transform = s < 1 ? "scale(" + s + ")" : "none";
    var els = stage.querySelectorAll(".abs, .footer__pics > div");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute("data-lr") === null) {
        var l = parseFloat(getComputedStyle(el).left);
        el.setAttribute("data-lr", isNaN(l) ? "" : String(l / rem));
        el.setAttribute("data-l0", el.style.left || "");
      }
      var lr = el.getAttribute("data-lr");
      if (lr === "") continue;
      el.style.left = s < 1 ? (parseFloat(lr) * rem / s) + "px" : el.getAttribute("data-l0");
    }
  };
  apply();
  window.addEventListener("resize", apply);
  if (mq.addEventListener) mq.addEventListener("change", apply);
})();
