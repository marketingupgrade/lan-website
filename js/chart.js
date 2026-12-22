// =====================================================================
// DE OFFICIËLE FAVORIETE-SPELLEN-GRAFIEK — parallelle coördinaten,
// maar dan volstrekt onleesbaar. Gebaseerd op het ECharts
// "parallel-nutrients"-voorbeeld, beroofd van elk nut.
//
// Huisregel: chaos is altijd een REACTIE op de bezoeker (hover, klik, knop).
// Niets trilt of knippert uit zichzelf; alleen wisselt er af en toe een
// asnaam zolang de grafiek in beeld is.
//
// ECharts (±1MB) wordt pas geladen zodra de grafiek bijna in beeld komt.
// =====================================================================
(function () {
  "use strict";

  const host = document.getElementById("games-parallel");
  if (!host) return;

  const el = (id) => document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (min, max, dec) => {
    const v = min + Math.random() * (max - min);
    return dec ? Math.round(v * 10 ** dec) / 10 ** dec : Math.round(v);
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const beep = (f) => { try { if (typeof blip === "function") blip(f); } catch (e) {} };

  const GAMES_LIST = (typeof GAMES !== "undefined" && GAMES.length)
    ? GAMES.slice()
    : ["Spel A", "Spel B", "Spel C", "Spel D", "Spel E"];

  const NEON = ["#ff00ff", "#00e0ff", "#39ff14", "#ffe600", "#ff5db1",
                "#ff7a00", "#9d4bff", "#00ffa2", "#ff2222", "#4bc0ff"];
  const BEIGE = "#a89f8d";
  const SMAAK = ["nee", "meh", "ok", "prima", "top", "elite", "???"];
  const SCHULD = ["jij", "de router", "de kat", "Kevin", "de maan"];

  // Alle assen: verschillende eenheden, richtingen en bedoelingen.
  // De eerste START_AXES staan er meteen; elke meting "ontdekt" er een bij.
  const num = (name, min, max, inverse, dec) =>
    ({ name, cfg: { type: "value", min, max, inverse: !!inverse }, gen: () => rnd(min, max, dec) });
  const log = (name, min, max) =>
    ({ name, cfg: { type: "log", min, max, inverse: false }, gen: () => rnd(min, max) });
  const cat = (name, data) =>
    ({ name, cfg: { type: "category", data, inverse: false }, gen: () => pick(data) });

  const AXES = [
    num("Rage / minuut", 0, 11, false, 1),
    num("Pizzavlekken (stuks)", 0, 100, true),
    log("Kabellengte (m)", 1, 64),
    num("Kans dat Kevin wint (%)", 0, 100),
    num("Decibellen om 03:00", 40, 120),
    num("Geofferde uren slaap", 0, 12, true, 1),
    cat("Smaak (officieel)", SMAAK),
    log("Stoelkraak (Hz)", 20, 20000),
    cat("Wiens schuld is de lag", SCHULD),
    num("Frikandellen p.p.", 0, 9, false, 1),
    num("Wachtwoord vergeten (x)", 0, 40, true),
    num("Windows-updates tijdens finale", 0, 7),
    num("Maandag (%)", 0, 100, true),
    num("GPU-temperatuur (°F)", 100, 212),
  ];
  const START_AXES = 7;

  const NEPNAMEN = [
    "Rage / uur", "iets met pizza", "kabel (gevoel)", "zie as 5", "zie as 2",
    "tijdelijk onbeschikbaar", "Y", "ook X", "€ per decibel", "vertrouwelijk",
    "zie bijlage", "diepte", "kleur (in kg)", "was laatst nog links",
  ];
  const LIES = [
    "officieel de beste", "niemand speelt dit", "Kevins favoriet",
    "verboden na 02:00", "veroorzaakt ruzie", "statistisch onmogelijk",
    "goedgekeurd door de koelkast",
  ];

  let chart = null;
  let order = [];       // zichtbare assen, van links naar rechts
  let styles = [];      // vaste willekeurige opmaak per as
  let names = [];       // huidige (on)naam per as
  let labels = [];      // huidige naam per spel
  let colors = [];
  let raw = [];         // raw[spel][as]
  let lies = {};        // tooltip-leugen per spel, zodat de tekst niet flikkert
  let readable = false; // "leesbare" modus: alles beige

  const say = (t) => { const s = el("chart-status"); if (s) s.textContent = t; };

  function measure() {
    raw = GAMES_LIST.map(() => AXES.map((a) => a.gen()));
    colors = GAMES_LIST.map((_, i) => NEON[i % NEON.length]);
    labels = GAMES_LIST.slice();
    lies = {};
  }

  function resetAxes() {
    order = AXES.slice(0, START_AXES).map((_, i) => i);
    names = AXES.map((a) => a.name);
    styles = AXES.map(() => ({
      nameRotate: rnd(-28, 28),
      nameGap: rnd(12, 40),
      nameColor: pick(NEON),
      labelRotate: pick([0, 30, 45, 60, 180]),
      lineColor: pick(NEON),
    }));
  }

  function lieAbout(i) {
    if (!lies[i]) {
      // noemt altijd een ander spel dan de lijn die je aanwijst
      const other = (i + rnd(1, labels.length - 1)) % labels.length;
      lies[i] = { naam: labels[other], conclusie: pick(LIES), pct: rnd(101, 340) };
    }
    return lies[i];
  }

  function buildOption() {
    return {
      backgroundColor: "transparent",
      animation: !reduce,
      animationDuration: 900,
      animationDurationUpdate: 1400,
      animationEasingUpdate: "elasticOut",
      tooltip: {
        trigger: "item",
        confine: true,
        backgroundColor: "#111",
        borderColor: "#39ff14",
        textStyle: { color: "#00ff6a", fontFamily: '"Courier New", monospace', fontSize: 11 },
        formatter: (p) => {
          const l = lieAbout(p.dataIndex);
          return `<b>${l.naam}</b> (denken we)<br>conclusie: ${l.conclusie}<br>` +
                 `betrouwbaarheid: ${l.pct}%<br><i>klik om te diskwalificeren</i>`;
        },
      },
      parallel: { left: 30, right: 40, top: 70, bottom: 26 },
      parallelAxis: order.map((ai, i) => {
        const s = styles[ai];
        return Object.assign({
          dim: i,
          name: names[ai],
          nameLocation: "end",
          nameRotate: s.nameRotate,
          nameGap: s.nameGap,
          nameTextStyle: { color: s.nameColor, fontFamily: '"Comic Sans MS", cursive', fontSize: 10, fontWeight: "bold" },
          axisLabel: { color: "#99aadd", fontFamily: '"Courier New", monospace', fontSize: 9, rotate: s.labelRotate },
          axisLine: { lineStyle: { color: s.lineColor, width: 1 } },
          axisTick: { lineStyle: { color: "#444" } },
        }, AXES[ai].cfg);
      }),
      series: [{
        type: "parallel",
        smooth: 0.45,
        emphasis: { lineStyle: { width: 6, opacity: 1 } },
        data: GAMES_LIST.map((_, gi) => ({
          name: labels[gi],
          value: order.map((ai) => raw[gi][ai]),
          lineStyle: { color: readable ? BEIGE : colors[gi], width: 3, opacity: 0.8 },
        })),
      }],
    };
  }

  function renderLegend() {
    const box = el("chart-legend");
    if (!box) return;
    // De kleurbolletjes schuiven één plek op: de legenda klopt dus nooit.
    box.innerHTML = labels.map((g, i) => {
      const c = readable ? BEIGE : colors[(i + 1) % colors.length];
      return `<span class="legend-item" style="--c:${c};transform:rotate(${rnd(-6, 6)}deg)">` +
             `<span class="legend-dot"></span>${g}</span>`;
    }).join("");
  }

  // rebuild = true als het aantal assen verandert; anders zwiepen de
  // bestaande lijnen naar hun nieuwe plek.
  function draw(rebuild) {
    if (!chart) return;
    chart.setOption(buildOption(), !!rebuild);
    renderLegend();
    const dims = el("chart-dims");
    if (dims) dims.textContent = order.length + pick([-3, -2, -1, 1, 2, 4]);
  }

  function renameOneAxis() {
    if (!chart || !order.length) return;
    names[pick(order)] = pick(NEPNAMEN);
    chart.setOption({ parallelAxis: order.map((ai) => ({ name: names[ai] })) });
  }

  // ------------------------------------------------------------ acties
  function remeasure() {
    measure();
    const hidden = AXES.map((_, i) => i).filter((i) => !order.includes(i));
    if (hidden.length) {
      const nieuw = pick(hidden);
      names[nieuw] = AXES[nieuw].name;
      order.splice(rnd(0, order.length), 0, nieuw);
      say(`doorbraak! nieuwe dimensie ontdekt: "${AXES[nieuw].name}".`);
    } else {
      resetAxes();
      say("te veel wetenschap. de grafiek is ingestort en opnieuw begonnen.");
    }
    draw(true);
    beep(380 + Math.random() * 300);
  }

  function shuffleAxes() {
    shuffle(order);
    // de namen husselen los van de assen mee, dus ze horen nergens meer bij
    const n = shuffle(order.map((ai) => names[ai]));
    order.forEach((ai, i) => { names[ai] = n[i]; });
    draw();
    say("assen gehusseld. de namen ook, maar anders.");
    beep(260);
  }

  function toggleReadable() {
    readable = !readable;
    el("chart-readable").textContent = readable ? "🥴 TOCH MAAR NIET" : "👓 MAAK LEESBAAR";
    draw();
    say(readable
      ? "leesbaarheid verhoogd: alle afleidende kleuren zijn verwijderd."
      : "kleuren hersteld. sorry daarvoor.");
    beep(readable ? 180 : 520);
  }

  function sortBy(how) {
    if (how === "alfabet") {
      // sorteert op alfabet. de letters. binnen elke naam.
      labels = labels.map((g) =>
        g.toLowerCase().replace(/[^a-z0-9]/g, "").split("").sort().join(""));
      say("gesorteerd op alfabet. per letter.");
    } else if (how === "kleur") {
      shuffle(colors);
      say("gesorteerd op kleur. welke volgorde? ja.");
    } else if (how === "gevoel") {
      const i = rnd(0, labels.length - 1);
      raw = raw.map(() => raw[i].slice());
      say(`iedereen voelt nu hetzelfde als ${labels[i]}. gelijkspel.`);
    } else {
      labels = GAMES_LIST.slice();
      say("niks gesorteerd. zoals gevraagd.");
    }
    lies = {};
    draw();
    beep(440);
  }

  function disqualify(i) {
    if (labels[i] === "Kevin") {
      say("dit is al Kevin. je kunt Kevin niet diskwalificeren.");
      beep(110);
      return;
    }
    const was = labels[i];
    labels[i] = "Kevin";
    raw[i] = AXES.map((a) => a.gen());
    lies = {};
    draw();
    say(labels.every((l) => l === "Kevin")
      ? "🏆 alle spellen zijn nu Kevin. KEVIN WINT DE LAN."
      : `${was} is gediskwalificeerd en vervangen door Kevin.`);
    beep(700);
  }

  // ------------------------------------------------------------ opstarten
  function init() {
    if (!window.echarts || chart) return;
    const loading = el("chart-loading");
    if (loading) loading.style.display = "none";

    chart = window.echarts.init(host, null, { renderer: "canvas" });
    resetAxes();
    measure();
    draw(true);

    chart.on("click", (p) => { if (p.componentType === "series") disqualify(p.dataIndex); });
    el("chart-remeasure").addEventListener("click", remeasure);
    el("chart-shuffle-axes").addEventListener("click", shuffleAxes);
    el("chart-readable").addEventListener("click", toggleReadable);
    el("chart-sort").addEventListener("change", (e) => sortBy(e.target.value));

    // Af en toe verandert één as stilletjes van naam (alleen in beeld).
    if (!reduce && "IntersectionObserver" in window) {
      let visible = false;
      new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }).observe(host);
      setInterval(() => { if (visible && !document.hidden) renameOneAxis(); }, 7000);
    }

    let rz = null;
    window.addEventListener("resize", () => {
      clearTimeout(rz);
      rz = setTimeout(() => chart.resize(), 150);
    }, { passive: true });
  }

  function loadEcharts() {
    if (window.echarts) { init(); return; }
    const s = document.createElement("script");
    s.src = "js/vendor/echarts.min.js";
    s.onload = init;
    s.onerror = () => {
      const loading = el("chart-loading");
      if (loading) loading.textContent = "📉 de grafiek weigerde te laden. net als Kevin.";
    };
    document.head.appendChild(s);
  }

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
