// Damilare Oduyomi portfolio. Vanilla JS, no dependencies.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Theme toggle, with a circular reveal where supported ---------- */
  const toggle = document.getElementById("theme-toggle");
  const syncToggle = () =>
    toggle.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  syncToggle();
  // Follow the system setting live, until the visitor picks a theme themselves
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    try { if (localStorage.getItem("theme")) return; } catch (_) {}
    root.dataset.theme = e.matches ? "light" : "dark";
    syncToggle();
  });
  toggle.addEventListener("click", (e) => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (_) {}
      syncToggle();
    };
    if (!document.startViewTransition || reduce) return apply();
    const r = toggle.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    document.startViewTransition(apply);
  });

  /* ---------- Nav: solid once scrolled, hides on scroll down ---------- */
  const nav = document.getElementById("nav");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 8);
    nav.classList.toggle("is-hidden", y > 400 && y > lastY && !mobile.classList.contains("is-open"));
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });

  const navToggle = document.getElementById("nav-toggle");
  const mobile = document.getElementById("nav-mobile");
  const setMenu = (open) => {
    mobile.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  };
  navToggle.addEventListener("click", () => setMenu(!mobile.classList.contains("is-open")));
  mobile.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  onScroll();

  // Current section highlight
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const sectionObs = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-current", a.hash === `#${en.target.id}`));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  ["top", "about", "work", "brand", "connect"].forEach((id) => sectionObs.observe(document.getElementById(id)));

  /* ---------- Headline rotator ---------- */
  const words = [...document.querySelectorAll(".rotator-word")];
  if (!reduce && words.length > 1) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      const prev = words[i];
      i = (i + 1) % words.length;
      prev.classList.remove("is-active");
      prev.classList.add("is-out");
      prev.setAttribute("aria-hidden", "true");
      setTimeout(() => prev.classList.remove("is-out"), 650);
      words[i].classList.add("is-active");
      words[i].removeAttribute("aria-hidden");
    }, 3200);
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduce) revealEls.forEach((el) => el.classList.add("is-visible"));
  else {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-visible");
        obs.unobserve(en.target);
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => obs.observe(el));
  }

  /* ---------- Count-up on the proof numbers ---------- */
  const fmt = new Intl.NumberFormat("en-US");
  const counts = document.querySelectorAll(".count");
  if (!reduce) {
    counts.forEach((el) => (el.textContent = "0"));
    const countObs = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        countObs.unobserve(en.target);
        const el = en.target, to = +el.dataset.to, t0 = performance.now(), dur = 1400;
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          el.textContent = fmt.format(Math.round(to * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(tick);
        };
        setTimeout(() => requestAnimationFrame(tick), 300);
      }),
      { threshold: 0.6 }
    );
    counts.forEach((el) => countObs.observe(el));
  }

  /* ---------- Sliding ink for tab lists ---------- */
  const moveInk = (list, ink) => {
    const sel = list.querySelector('[aria-selected="true"]');
    if (!sel || !ink) return;
    ink.style.width = `${sel.offsetWidth}px`;
    ink.style.transform = `translateX(${sel.offsetLeft}px)`;
  };

  // Generic roving-tabindex tablist with arrow keys
  const wireTabs = (list, onSelect) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const ink = list.querySelector(".tab-ink, .seg-ink");
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab);
      moveInk(list, ink);
    };
    tabs.forEach((t, idx) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        select(tabs[(idx + d + tabs.length) % tabs.length], true);
      });
    });
    requestAnimationFrame(() => moveInk(list, ink));
    addEventListener("resize", () => moveInk(list, ink));
    document.fonts && document.fonts.ready.then(() => moveInk(list, ink));
  };

  const aboutList = document.querySelector("[data-tabs] .tab-list");
  wireTabs(aboutList, (tab) => {
    document.querySelectorAll("[data-tabs] .tab-panel").forEach((p) => (p.hidden = p.id !== tab.getAttribute("aria-controls")));
  });

  const seg = document.querySelector("[data-stages] .seg");
  wireTabs(seg, (tab) => {
    document.querySelectorAll("[data-screen-panel]").forEach((p) => (p.hidden = p.dataset.screenPanel !== tab.dataset.screen));
    document.querySelector("[data-hint]").classList.toggle("is-off", tab.dataset.screen === "app");
  });

  /* ---------- Compare slider (native range input, so keyboard works) ---------- */
  document.querySelectorAll("[data-compare]").forEach((box) => {
    const input = box.querySelector("input");
    const set = (v) => {
      box.style.setProperty("--pos", `${v}%`);
      box.dataset.near = v < 18 ? "left" : v > 82 ? "right" : "";
    };
    input.addEventListener("input", () => set(+input.value));
    input.addEventListener("pointerdown", () => box.classList.add("is-dragging"));
    addEventListener("pointerup", () => box.classList.remove("is-dragging"));

    // A short sweep the first time it scrolls into view, so people see it moves
    if (!reduce) {
      const sweepObs = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        sweepObs.disconnect();
        const t0 = performance.now();
        const path = (p) => 50 + 22 * Math.sin(p * Math.PI * 2) * (1 - p);
        const step = (now) => {
          if (box.classList.contains("is-dragging")) return;
          const p = Math.min(1, (now - t0) / 1600);
          const v = path(p);
          input.value = v;
          set(v);
          if (p < 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 250);
      }, { threshold: 0.5 });
      sweepObs.observe(box);
    }
  });

  /* ---------- Back to top: shows after the hero, ring tracks scroll progress ---------- */
  const toTop = document.getElementById("to-top");
  const updateToTop = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    toTop.classList.toggle("is-shown", scrollY > innerHeight * 0.8);
    toTop.style.setProperty("--progress", max > 0 ? Math.min(1, scrollY / max).toFixed(3) : 0);
  };
  addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();
  toTop.addEventListener("click", (e) => {
    e.preventDefault();
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.querySelector(".brand").focus({ preventScroll: true });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  document.querySelectorAll(".zoom").forEach((btn) =>
    btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      lightboxImg.src = btn.dataset.full || img.src;
      lightboxImg.alt = img.alt;
      lightbox.showModal();
    })
  );
  document.getElementById("lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => e.target === lightbox && lightbox.close());

  document.getElementById("copyright-year").textContent = `© ${new Date().getFullYear()} Oluwadamilare Oduyomi`;
});
