// =====================================================================
// NOG MEER HORROR — losse, lichte ellende die niets blokkeert.
// Bevat: KABELTJE de assistent, kopieersabotage, titelbalk-terreur,
// en de liegende "terug naar boven"-knop.
// Draait NA main.js, dus blip()/airhorn() zijn beschikbaar (met vangnet).
// =====================================================================
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const beep = (f) => { try { if (typeof blip === "function") blip(f); } catch (e) {} };
  const horn = () => { try { if (typeof airhorn === "function") airhorn(); } catch (e) {} };

  // ---------------------------------------------------------------- toast
  // Eén nette plek voor alle leugens die even langskomen.
  const toastWrap = document.createElement("div");
  toastWrap.className = "hb-toast-wrap";
  document.body.appendChild(toastWrap);

  function toast(msg, ms) {
    const t = document.createElement("div");
    t.className = "hb-toast";
    t.textContent = msg;
    toastWrap.appendChild(t);
    setTimeout(() => {
      t.classList.add("leaving");
      setTimeout(() => t.remove(), 420);
    }, ms || 3200);
  }

  // ================================================================
  // KABELTJE™ — je persoonlijke LAN-assistent. Ongevraagd. Behulpzaam
  // op de verkeerde manier. Sluiten mag, maar hij komt twee keer terug
  // met een schuldgevoel. Daarna snapt hij de hint. (budget = heilig)
  // ================================================================
  const TIPS = [
    "Wist je dat? Als je je netwerkkabel vergeet, werkt het internet niet. 🔌",
    "Tip: zet je pc AAN voordat je gaat gamen. Dit scheelt enorm.",
    "Pro-tip: de LAN begint op 27 december. Elk jaar. Ik blijf het zeggen.",
    "Heb je al water gedronken? Nee? Ik ook niet. Ik ben een kabel.",
    "Tip: om sneller te laden, klik je nergens. Werkt niet, maar toch.",
    "Wist je dat? Je kunt dit venster sluiten. (grapje. of niet.)",
    "Tip: neem een stoel mee. Staand gamen is een statement, geen strategie.",
    "Vergeet niet te saven. Ik weet niet waarvan. Doe het gewoon.",
    "Heb je al op de toeter gedrukt? De buurman mist je.",
    "Tip: als het traag is, ligt het aan jou. (dit is geen echte tip)",
  ];
  let tipIdx = Math.floor(Math.random() * TIPS.length);
  let returns = 0;             // hij komt max 2x terug na sluiten
  const MAX_RETURNS = 2;
  let tipTimer = null;
  let assistant = null;

  function buildAssistant() {
    assistant = document.createElement("div");
    assistant.className = "lan-assistant hidden";
    assistant.setAttribute("role", "complementary");
    assistant.innerHTML =
      '<div class="lan-assistant-bubble">' +
        '<span class="lan-assistant-name">🔌 KABELTJE™ — je LAN-assistent</span>' +
        '<span class="lan-assistant-mascot" aria-hidden="true">🔌</span>' +
        '<span class="lan-assistant-tip"></span>' +
        '<div class="lan-assistant-actions">' +
          '<button type="button" class="a-next">volgende tip ▶</button>' +
          '<button type="button" class="a-close">sluiten ✕</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(assistant);

    assistant.querySelector(".a-next").addEventListener("click", nextTip);
    assistant.querySelector(".a-close").addEventListener("click", closeAssistant);
  }

  function renderTip() {
    assistant.querySelector(".lan-assistant-tip").textContent = TIPS[tipIdx % TIPS.length];
  }

  function showAssistant(firstTime) {
    if (!assistant) buildAssistant();
    renderTip();
    assistant.classList.remove("hidden");
    if (!reduce) {
      assistant.classList.remove("arriving");
      void assistant.offsetWidth;
      assistant.classList.add("arriving");
    }
    beep(620);
    clearInterval(tipTimer);
    tipTimer = setInterval(() => { if (!assistant.classList.contains("hidden")) nextTip(true); }, 13000);
  }

  function nextTip(silent) {
    tipIdx = (tipIdx + 1) % TIPS.length;
    renderTip();
    if (!silent) beep(500);
  }

  function closeAssistant() {
    assistant.classList.add("hidden");
    clearInterval(tipTimer);
    if (returns < MAX_RETURNS) {
      returns++;
      const guilt = returns === 1
        ? "ok ik ga al. 🔌"
        : "echt? alweer? 🔌💧";
      toast(guilt, 2200);
      // hij komt terug. natuurlijk komt hij terug.
      setTimeout(() => {
        const bubble = TIPS_GUILT[Math.min(returns - 1, TIPS_GUILT.length - 1)];
        tipIdx = TIPS.indexOf(bubble) >= 0 ? TIPS.indexOf(bubble) : tipIdx;
        showAssistant(false);
      }, 9000 + returns * 3000);
    } else {
      toast("oké… ik snap de hint. 🔌💔 (kabeltje is weg)", 3600);
    }
  }

  const TIPS_GUILT = [
    "Ik ben terug! Je miste vast een tip. 🔌",
    "Laatste kans om van mij te houden. 🔌💔",
  ];

  // Kabeltje arriveert ná de eerste popup-golf, zodat het niet botst.
  setTimeout(() => showAssistant(true), 15000);

  // ================================================================
  // KOPIEERSABOTAGE — alles wat je kopieert wordt vervangen door
  // levensadvies. Werkt op elke tekstselectie. 100% onbetrouwbaar.
  // ================================================================
  const COPY_LINES = [
    "neem gewoon je pc mee",
    "de LAN is van 27 t/m 30 december",
    "vergeet je netwerkkabel niet (Kevin)",
    "dit heb je niet gekopieerd. je hebt NIKS gekopieerd.",
    "ctrl+c werkt hier anders. welkom.",
  ];
  document.addEventListener("copy", (e) => {
    const sel = String(window.getSelection ? window.getSelection() : "").trim();
    if (!sel) return; // niets geselecteerd? dan laten we het met rust.
    const line = pick(COPY_LINES);
    try {
      e.clipboardData.setData("text/plain", line);
      e.preventDefault();
      toast("📋 gekopieerd: “" + line + "”", 3000);
      beep(240);
    } catch (err) { /* sommige browsers laten dit niet toe; dan niet. */ }
  });

  // ================================================================
  // TITELBALK-TERREUR — zodra je het tabblad verlaat, begint de titel
  // je te smeken om terug te komen. Kom je terug? Alles weer normaal.
  // ================================================================
  const realTitle = document.title;
  const NAGS = [
    "(1) KOM TERUG!!!",
    "⬅ de LAN wacht op JOU",
    "hallo? 👁️👁️",
    "we missen je al 🥺",
    "de countdown loopt zonder jou door…",
  ];
  let nagTimer = null;
  let nagIdx = 0;
  function startNagging() {
    if (nagTimer) return;
    nagIdx = 0;
    nagTimer = setInterval(() => {
      document.title = NAGS[nagIdx % NAGS.length];
      nagIdx++;
    }, 1400);
  }
  function stopNagging() {
    clearInterval(nagTimer);
    nagTimer = null;
    document.title = realTitle;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) startNagging(); else stopNagging();
  });
  window.addEventListener("blur", startNagging);
  window.addEventListener("focus", stopNagging);

  // ================================================================
  // "TERUG NAAR BOVEN" — een knop (bovenaan, uiteraard) die je overal
  // heen brengt BEHALVE naar boven. Na 2 leugens geeft hij toe.
  // ================================================================
  const toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top-liar";
  toTop.textContent = "⬆ TERUG NAAR BOVEN";
  document.body.appendChild(toTop);

  let toTopLies = 0;
  const TOP_LIES = [
    "⬆ bijna! (dit is beneden)",
    "⬆ oeps, verkeerde kant",
  ];
  toTop.addEventListener("click", () => {
    if (toTopLies < 2) {
      toTopLies++;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      // een willekeurige plek die NIET boven is
      const target = Math.floor(max * (0.35 + Math.random() * 0.6));
      window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
      toast(TOP_LIES[toTopLies - 1], 2400);
      beep(180);
    } else {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      toTop.textContent = "⬆ …goed dan. boven.";
      toast("fijn. boven. saai. 🙄", 2600);
      horn();
    }
  });

  // verschijnt pas als je ver genoeg naar beneden bent (passief, cheap)
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      toTop.classList.toggle("visible", window.scrollY > 600);
      ticking = false;
    });
  }, { passive: true });

  // ================================================================
  // ALLE KNOPPEN DODGEN — elke <button> ontwijkt je cursor 1 of 2 keer
  // (willekeurig per knop) en gaat daarna braaf op z'n plek staan, zodat
  // je 'm alsnog kunt indrukken. Alleen op apparaten met een echte
  // cursor; op touch (geen hover) krijgen knoppen gewoon genade.
  // ================================================================
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Knoppen met een eigen transform-grap laten we met rust (anders botst het):
  //  #mt-knob draait, .to-top-liar schuift in/uit beeld.
  const dodgeSkip = (b) => b.id === "mt-knob" || b.classList.contains("to-top-liar");

  if (canHover && !reduce) {
    const dodgeState = new WeakMap();

    document.addEventListener("pointerover", (e) => {
      const btn = e.target.closest && e.target.closest("button");
      if (!btn || dodgeSkip(btn)) return;

      let st = dodgeState.get(btn);
      if (!st) {
        st = { count: 0, limit: 1 + Math.floor(Math.random() * 2), last: 0 };
        dodgeState.set(btn, st);
      }
      if (st.count >= st.limit) return;          // klaar: knop staat stil en is klikbaar
      const now = performance.now();
      if (now - st.last < 350) return;           // kleine cooldown tegen meervoudig vuren
      st.last = now;
      st.count++;

      const r = btn.getBoundingClientRect();
      let dx = (r.left + r.width / 2) - e.clientX;
      let dy = (r.top + r.height / 2) - e.clientY;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; }
      const len = Math.hypot(dx, dy) || 1;
      const dist = 70 + Math.random() * 55;
      let tx = (dx / len) * dist;
      let ty = (dy / len) * dist;
      // binnen beeld houden
      const pad = 6;
      tx = Math.max(pad - r.left, Math.min(window.innerWidth - pad - r.right, tx));
      ty = Math.max(pad - r.top, Math.min(window.innerHeight - pad - r.bottom, ty));

      // snappy wegschieten: kort en scherp
      btn.style.transition = "transform 0.12s cubic-bezier(.2,.85,.3,1)";
      btn.style.transform = `translate(${tx}px, ${ty}px)`;
      beep(360 + st.count * 60);

      if (st.count >= st.limit) {
        // laatste keer: elastisch terugveren (één bounce-overshoot) en stilstaan
        setTimeout(() => {
          btn.style.transition = "transform 0.5s cubic-bezier(.34,1.56,.64,1)";
          btn.style.transform = "";
        }, 200);
      }
    });
  }
})();
