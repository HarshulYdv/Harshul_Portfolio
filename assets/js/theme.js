// A travelling wave reveals dark ink from the right and recedes for light.
(() => {
  const root = document.documentElement,
    button = document.querySelector("#theme");
  let dark = root.dataset.theme === "dark",
    active;
  button.setAttribute("aria-checked", String(dark));
  const wave = Array.from({ length: 25 }, (_, frame) => {
    const t = frame / 24;
    const edge = Array.from({ length: 65 }, (_, i) => {
      const y = i / 64;
      const bend = 7 * Math.sin(5 * y - 4 * t) + 3 * Math.sin(9 * y + 5 * t) + 12 * (y - 0.5);
      const x = 101 - 102 * t + Math.sin(Math.PI * t) * bend;
      return x.toFixed(3) + "% " + y * 100 + "%";
    });
    return { clipPath: "polygon(102% 0, " + edge.join(",") + ", 102% 100%)" };
  });
  button.addEventListener("click", () => {
    active?.skipTransition();
    dark = !dark;
    const next = dark;
    const apply = () => {
      if (next !== dark) return;
      root.dataset.theme = next ? "dark" : "light";
      try {
        localStorage.setItem("hy-mode", root.dataset.theme);
      } catch {}
      button.setAttribute("aria-checked", String(next));
      const thumb = button.querySelector("i");
      thumb.classList.add("squash");
      thumb.onanimationend = () => thumb.classList.remove("squash");
    };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    root.classList.add("wave");
    const transition = (active = document.startViewTransition(apply));
    transition.ready
      .then(() => {
        if (active !== transition) return;
        root.animate(wave, {
          pseudoElement: next ? "::view-transition-new(root)" : "::view-transition-old(root)",
          duration: 700,
          easing: "cubic-bezier(.42,0,.2,1)",
          fill: "both",
          direction: next ? "normal" : "reverse",
        });
      })
      .catch(() => transition.skipTransition());
    transition.finished.then(() => {
      if (active === transition) {
        active = null;
        root.classList.remove("wave");
      }
    });
  });
})();
