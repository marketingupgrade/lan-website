// =====================================================================
// GSAP-MISÈRE — professionele animatiesoftware, onprofessioneel ingezet.
// GSAP is een prachtige library. Wat wij ermee doen is dat niet.
// Alles hier degradeert netjes: geen gsap = gewoon de oude ellende.
// =====================================================================

(function () {
  if (typeof gsap === "undefined") return;
  if (typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);

  // (De titel stond vroeger per letter te dobberen — constante trill,
  //  dus eruit. De WordArt blijft gewoon scheef en lelijk staan.)

  // ------------------------------------------------ secondenblok: elastische dreun per tik
  const secsEl = document.getElementById("cd-secs");
  if (secsEl) {
    const secsBlock = secsEl.closest(".time-block");
    new MutationObserver(() => {
      gsap.fromTo(
        secsBlock,
        { scale: 1.35, rotation: gsap.utils.random(-8, 8) },
        { scale: 1, rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.3)" }
      );
    }).observe(secsEl, { childList: true });
  }

  // (De foto's "ademden" vroeger eindeloos — ook constante trill, eruit.
  //  Ze zakken nog wel scheef binnen tijdens het scrollen, hieronder.)

  // ------------------------------------------------ secties draaien binnen bij het scrollen
  if (typeof ScrollTrigger !== "undefined") {
    gsap.utils.toArray(".content-box").forEach((box, i) => {
      gsap.from(box, {
        rotation: i % 2 ? 14 : -14,
        skewX: i % 2 ? -8 : 8,
        scale: 0.7,
        opacity: 0.2,
        duration: 0.9,
        ease: "back.out(2.5)",
        scrollTrigger: { trigger: box, start: "top 88%" },
      });
    });
  }

  // (De toeter-knop vluchtte hier apart; nu doen ÁLLE knoppen dat 1-2x
  //  via js/horrible.js, dus deze losse versie is eruit.)

  // ------------------------------------------------ popup: elastische binnenkomst
  const popup = document.getElementById("popup-ad");
  if (popup) {
    new MutationObserver(() => {
      if (!popup.classList.contains("hidden")) {
        gsap.from(popup, {
          y: -600,
          rotation: 25,
          duration: 1.1,
          ease: "bounce.out",
        });
      }
    }).observe(popup, { attributes: true, attributeFilter: ["class"] });
  }

  // ------------------------------------------------ de gremlin: elke 15s doet een
  // willekeurig element een rondje. Geen reden. Geen waarschuwing.
  const GREMLIN_TARGETS = [
    ".counter-box", ".badge", ".btn", ".stat", ".sponsors li",
    ".nav-list li", ".time-block", "#mt-knob", ".wisdom",
  ];
  setInterval(() => {
    const pool = document.querySelectorAll(GREMLIN_TARGETS.join(","));
    if (!pool.length) return;
    const victim = pool[Math.floor(Math.random() * pool.length)];
    gsap.fromTo(victim,
      { rotation: 0 },
      { rotation: 360, duration: 1.4, ease: "elastic.out(0.8, 0.3)" }
    );
  }, 15000);

  // ------------------------------------------------ epische modus: gsap doet er een schep bovenop
  const epicBtn = document.getElementById("btn-epic");
  if (epicBtn) {
    epicBtn.addEventListener("click", () => {
      if (!document.body.classList.contains("epic-mode")) return;
      gsap.fromTo(".content-box",
        { scale: 0.9 },
        {
          scale: 1,
          rotation: () => gsap.utils.random(-3, 3),
          duration: 0.5,
          ease: "elastic.out(1.2, 0.2)",
          stagger: { each: 0.05, from: "random" },
        }
      );
    });
  }
})();
