// =====================================================================
// DE OFFICIËLE FAVORIETE-SPELLEN-GRAFIEK — parallelle coördinaten,
// maar dan volstrekt onleesbaar. Gebaseerd op het ECharts
// "parallel-nutrients"-voorbeeld, beroofd van elk nut.
//
// ECharts (±1MB) wordt pas geladen zodra de grafiek in beeld scrolt,
// zodat de rest van de site snel blijft.
// =====================================================================
(function () {
  "use strict";

  const host = document.getElementById("games-parallel");
  if (!host) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (min, max, dec) => {
    const v = min + Math.random() * (max - min);
    return dec ? Math.round(v * 10 ** dec) / 10 ** dec : Math.round(v);
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const beep = (f) => { try { if (typeof blip === "function") blip(f); } catch (e) {} };

  const GAMES_LIST = (typeof GAMES !== "undefined" && GAMES.length)
    ? GAMES.slice()
    : ["Spel A", "Spel B", "Spel C", "Spel D", "Spel E"];

  // Neon-palet dat nergens bij past. Dat is de bedoeling.
  const NEON = ["#ff00ff", "#00e0ff", "#39ff14", "#ffe600", "#ff5db1",
                "#ff7a00", "#9d4bff", "#00ffa2", "#ff2222", "#4bc0ff"];

  const SMAAK = ["nee", "meh", "ok", "prima", "top", "elite", "???"];

  // De assen: allemaal verschillende eenheden, richtingen en bedoelingen.
  const AXES = [
    { name: "Rage / minuut",            cfg: { min: 0, max: 11 },                         gen: () => rnd(0, 11, 1) },
    { name: "Pizzavlekken (stuks)",     cfg: { min: 0, max: 100, inverse: true },         gen: () => rnd(0, 100) },
    { name: "Kabellengte (m)",          cfg: { type: "log", min: 1, max: 64 },            gen: () => rnd(1, 64) },
    { name: "Kans dat Kevin wint (%)",  cfg: { min: 0, max: 100 },                        gen: () => rnd(0, 100) },
    { name: "Decibellen om 03:00",      cfg: { min: 40, max: 120 },                       gen: () => rnd(40, 120) },
    { name: "Geofferde uren slaap",     cfg: { min: 0, max: 12, inverse: true },          gen: () => rnd(0, 12, 1) },
    { name: "Smaak (officieel)",        cfg: { type: "category", data: SMAAK },           gen: () => pick(SMAAK) },
  ];

  let chart = null;
  let order = AXES.map((_, i) => i);   // volgorde van de assen (hussel-baar)
  let colors = [];                     // kleur per spel
  let raw = [];                        // raw[gi][baseAxisIndex]

  function regenData() {
    raw = GAMES_LIST.map(() => AXES.map((a) => a.gen()));
    colors = GAMES_LIST.map((_, i) => NEON[i % NEON.length]);
  }

  function buildOption() {
    const parallelAxis = order.map((bi, i) => {
      const a = AXES[bi];
      return Object.assign(
        {
          dim: i,
          name: a.name,
          nameLocation: "end",
          nameRotate: rnd(-25, 25),               // schots en scheef
          nameGap: 18 + rnd(0, 16),
          nameTextStyle: {
            color: pick(NEON),
            fontFamily: '"Comic Sans MS", cursive',
            fontSize: 9,
            fontWeight: "bold",
          },
          axisLabel: {
            color: "#9ad",
            fontFamily: '"Courier New", monospace',
            fontSize: 8,
            rotate: pick([0, 30, 45, 60]),         // willekeurige leeshoek
            showMaxLabel: true,
          },
          axisLine: { lineStyle: { color: pick(NEON), width: 1 } },
          axisTick: { lineStyle: { color: "#444" } },
        },
        a.cfg
      );
    });

    const data = GAMES_LIST.map((g, gi) => ({
      name: g,
      value: order.map((bi) => raw[gi][bi]),
      lineStyle: { color: colors[gi], width: 2, opacity: 0.75 },
    }));

    const LIES = [
      "officieel de beste", "niemand speelt dit", "Kevins favoriet",
      "verboden na 02:00", "veroorzaakt ruzie", "statistisch onmogelijk",
      "goedgekeurd door de koelkast",
    ];

    return {
      backgroundColor: "transparent",
      animation: !reduce,
      animationDuration: reduce ? 0 : 900,
      tooltip: {
        trigger: "item",
        backgroundColor: "#111",
        borderColor: "#39ff14",
        textStyle: { color: "#00ff6a", fontFamily: '"Courier New", monospace', fontSize: 11 },
        formatter: (p) =>
          `<b>${p.name || "???"}</b><br>conclusie: ${pick(LIES)}<br>` +
          `betrouwbaarheid: ${rnd(0, 100)}%<br><i>(gegevens kunnen afwijken van de werkelijkheid)</i>`,
      },
      parallel: {
        left: 28, right: 28, top: 44, bottom: 24,
        parallelAxisDefault: { nameTruncate: { maxWidth: 70 } },
      },
      parallelAxis,
      series: [
        {
          type: "parallel",
          smooth: 0.3,                 // net genoeg golving om het erger te maken
          lineStyle: { width: 2, opacity: 0.75 },
          emphasis: { lineStyle: { width: 4, opacity: 1 } },
          data,
        },
      ],
    };
  }

  function renderLegend() {
    const el = document.getElementById("chart-legend");
    if (!el) return;
    // Een "legenda" die te krap en te scheef is om te gebruiken.
    el.innerHTML = GAMES_LIST.map(
      (g, i) =>
        `<span class="legend-item" style="--c:${colors[i]};transform:rotate(${rnd(-6, 6)}deg)">` +
        `<span class="legend-dot"></span>${g}</span>`
    ).join("");
  }

  function apply(animate) {
    if (!chart) return;
    chart.setOption(buildOption(), true);
    renderLegend();
    if (animate) beep(380 + Math.random() * 300);
  }

  function init() {
    if (!window.echarts) return;
    const loading = document.getElementById("chart-loading");
    if (loading) loading.style.display = "none";

    chart = window.echarts.init(host, null, { renderer: "canvas" });
    regenData();
    apply(false);

    // knoppen
    const reBtn = document.getElementById("chart-remeasure");
    if (reBtn) reBtn.addEventListener("click", () => {
      regenData();
      apply(true);
      reBtn.textContent = pick([
        "🔬 HERMEET DE DATA", "🔬 NÓG EEN KEER METEN", "🔬 DIT KLOPT VAST WÉL",
        "🔬 METEN = WETEN (niet)", "🔬 OPNIEUW GEFABRICEERD",
      ]);
    });

    const axBtn = document.getElementById("chart-shuffle-axes");
    if (axBtn) axBtn.addEventListener("click", () => {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      apply(true);
    });

    const sortSel = document.getElementById("chart-sort");
    if (sortSel) sortSel.addEventListener("change", () => {
      // "sorteren" husselt gewoon de kleuren. niemand wordt er wijzer van.
      colors = GAMES_LIST.map(() => pick(NEON));
      apply(true);
      const note = document.getElementById("chart-legend");
      if (note) note.setAttribute("title", "gesorteerd. je ziet het verschil niet. dat klopt.");
    });

    // meeschalen
    let rz = null;
    window.addEventListener("resize", () => {
      clearTimeout(rz);
      rz = setTimeout(() => { if (chart) chart.resize(); }, 150);
    }, { passive: true });
  }

  function loadEcharts() {
    if (window.echarts) { init(); return; }
    const s = document.createElement("script");
    s.src = "js/vendor/echarts.min.js";
    s.defer = true;
    s.onload = init;
    s.onerror = () => {
      const loading = document.getElementById("chart-loading");
      if (loading) loading.textContent = "📉 de grafiek weigerde te laden. net als Kevin.";
    };
    document.head.appendChild(s);
  }

  // Lazy-load: pas inladen als de grafiek bijna in beeld komt.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); loadEcharts(); }
      },
      { rootMargin: "250px" }
    );
    io.observe(host);
  } else {
    loadEcharts();
  }
})();
