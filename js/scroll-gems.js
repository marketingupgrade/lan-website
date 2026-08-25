// =====================================================================
// SCROLL-GEMMEN — drie chique micro-interacties, bewust misbruikt.
// Overgezet van React/GSAP naar vanilla JS (deze site heeft geen build
// en moet offline op de LAN draaien). De MOTION is letterlijk gekopieerd:
// elke duur, ease, stagger en constante staat exact zoals in het origineel.
// Alleen de skin is verpest tot huisstijl. Degradeert netjes zonder GSAP.
// =====================================================================

(function () {
  if (typeof gsap === "undefined") return;
  if (typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ==================================================================
  // GEM 1 — STROKE-FILL WIPE
  // ==================================================================
  (function strokeFillScroll() {
    const root = document.querySelector(".sfs");
    if (!root || typeof ScrollTrigger === "undefined" || reduce) return;

    const pin = root.querySelector(".sfs-pin");
    const stage = root.querySelector(".sfs-stage");
    const statement = root.querySelector(".sfs-statement");
    const fills = Array.from(root.querySelectorAll(".sfs-fill"));
    if (!pin || !stage || !statement || !fills.length) return;

    const closed = fills.map((_, i) => (i === 0 ? 40 : 100));
    fills.forEach((el, i) => {
      gsap.set(el, { clipPath: `inset(0% ${closed[i]}% 0% 0%)` });
    });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: "bottom bottom",
        pin: stage,
        scrub: 0.8,
      },
    });

    let at = 0;
    fills.forEach((el, i) => {
      const dur = closed[i] / 100;
      tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: dur }, at);
      at += dur * 0.85;
    });
    tl.to({}, { duration: 0.12 });

    tl.fromTo(
      statement,
      { y: "2.5vh" },
      { y: "-2.5vh", duration: tl.duration(), ease: "none" },
      0
    );
  })();

  // ==================================================================
  // GEM 2 — ROLODEX-TROMMEL
  // ==================================================================
  (function rolodexTextScroll() {
    const root = document.querySelector(".rlx-root");
    if (!root || typeof ScrollTrigger === "undefined" || reduce) return;

    const track = root.querySelector(".rlx-track");
    const stage = root.querySelector(".rlx-stage");
    const faces = Array.from(root.querySelectorAll(".rlx-face"));
    const countEl = root.querySelector(".rlx-count");
    if (!track || !stage || faces.length < 2) return;

    // Animatie-constanten — LETTERLIJK uit het origineel.
    const FLIP = 1;
    const DWELL = 0.4;
    const LEAD = 0.25;
    const SETTLE = 0.65;
    const TILT = 12;
    const EASE = "power4.inOut";

    faces.forEach((f) => f.classList.remove("rlx-face-hidden"));
    gsap.set(faces.slice(1), { rotationX: -90 });

    let shown = 0;
    const midTimes = [];
    const setCount = (n) => {
      if (n === shown || !countEl) return;
      const dir = n > shown ? 1 : -1;
      shown = n;
      countEl.textContent = String(n + 1).padStart(2, "0");
      gsap.fromTo(
        countEl,
        { rotationX: -85 * dir, autoAlpha: 0, transformPerspective: 240 },
        { rotationX: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" }
      );
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        pin: stage,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        const t = tl.time();
        let n = 0;
        for (const m of midTimes) if (t >= m) n++;
        setCount(n);
      },
    });

    let cursor = LEAD;
    for (let i = 0; i < faces.length - 1; i++) {
      const tilt = i % 2 ? TILT : -TILT;

      tl.to(faces[i], { rotationX: 90, rotationZ: tilt, duration: FLIP, ease: EASE }, cursor);
      tl.to(faces[i], { autoAlpha: 0, duration: 0.3 * FLIP, ease: "power1.out" }, cursor + 0.5 * FLIP);

      tl.fromTo(
        faces[i + 1],
        { rotationX: -90, rotationZ: -tilt },
        { rotationX: 0, rotationZ: 0, duration: FLIP, ease: EASE },
        cursor
      );
      tl.fromTo(
        faces[i + 1],
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.35 * FLIP, ease: "power1.out" },
        cursor + 0.3 * FLIP
      );

      midTimes.push(cursor + 0.5 * FLIP);
      cursor += FLIP + (i < faces.length - 2 ? DWELL : 0);
    }
    tl.to({}, { duration: SETTLE }, cursor);
  })();

  // ==================================================================
  // GEM 3 — SPOTLIGHT-INDEX (foto's zijn onze eigen LAN-kiekjes)
  // ==================================================================
  (function spotlightIndex() {
    const root = document.querySelector(".spi");
    const media = root && root.querySelector(".spi-media");
    const frame = root && root.querySelector(".spi-frame");
    const counter = root && root.querySelector(".spi-counter");
    if (!root || !media || !frame || !counter) return;

    // Constanten — LETTERLIJK uit het origineel.
    const LERP_FACTOR = 0.16;
    const PLATEAU_START = 0.22;
    const ZOOM_DURATION = 0.55;
    const ZOOM_FROM_SCALE = 1.16;

    const items = Array.from(root.querySelectorAll(".spi-item"));
    const shots = Array.from(root.querySelectorAll(".spi-shot"));
    const total = String(items.length).padStart(2, "0");
    const motionOK = !reduce;

    const setX = items.map((el) => gsap.quickSetter(el, "x", "px"));
    const xNow = items.map(() => 0);

    let clearance = 0;
    const measure = () => {
      const gutter = Math.min(48, window.innerWidth * 0.05);
      clearance = frame.getBoundingClientRect().width + gutter;
    };
    measure();
    window.addEventListener("resize", measure);

    let active = -1;
    const swap = (i) => {
      active = i;
      items.forEach((el, j) => el.classList.toggle("spi-active", j === i));
      shots.forEach((img, j) => (img.style.visibility = j === i ? "visible" : "hidden"));
      if (i > -1) {
        media.classList.add("spi-on");
        counter.textContent = String(i + 1).padStart(2, "0") + " / " + total;
        if (motionOK) {
          gsap.fromTo(
            shots[i],
            { scale: ZOOM_FROM_SCALE },
            { scale: 1, duration: ZOOM_DURATION, ease: "power3.out", overwrite: "auto" }
          );
        }
      } else {
        media.classList.remove("spi-on");
      }
    };

    const retarget = () => {
      const mid = window.innerHeight / 2;
      const reach = window.innerHeight * 0.5;
      let bestIdx = -1;
      let bestDist = Infinity;

      items.forEach((el, i) => {
        const box = el.getBoundingClientRect();
        const gap = box.top + box.height / 2 - mid;
        const n = Math.min(Math.abs(gap) / reach, 1);
        const t = Math.min(Math.max((n - PLATEAU_START) / (1 - PLATEAU_START), 0), 1);
        const fall = 1 - t * t * (3 - 2 * t);
        const target = clearance * fall;
        xNow[i] += (target - xNow[i]) * (motionOK ? LERP_FACTOR : 1);
        setX[i](xNow[i]);

        if (mid >= box.top && mid <= box.bottom && Math.abs(gap) < bestDist) {
          bestDist = Math.abs(gap);
          bestIdx = i;
        }
      });

      if (bestIdx !== active) swap(bestIdx);
    };

    const watch = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          gsap.ticker.add(retarget);
        } else {
          gsap.ticker.remove(retarget);
          if (active !== -1) swap(-1);
        }
      });
    });
    watch.observe(root);
  })();
})();
