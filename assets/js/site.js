const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Copy email
document.querySelector("#copy").onclick = async function () {
  const addr = document.querySelector("#addr");
  clearTimeout(this.resetCopy);
  try {
    await navigator.clipboard.writeText(addr.textContent.trim());
    this.textContent = "Copied ✓";
    this.classList.add("done");
    if (!prefersReducedMotion)
      this.animate([{ transform: "scale(.95)" }, { transform: "scale(1)" }], { duration: 180 });
  } catch {
    const range = document.createRange();
    range.selectNodeContents(addr);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    this.textContent = "Email selected";
  }
  this.resetCopy = setTimeout(() => {
    this.textContent = "Copy email";
    this.classList.remove("done");
  }, 2200);
};

(() => {
  const all = (q) => document.querySelectorAll(q);
  function time() {
    const value = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    all(".clock").forEach((el) => (el.textContent = value + " IST"));
  }
  time();
  setInterval(time, 15000);
  const view = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("shown");
          view.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  all("section h2,.sign").forEach((el) => view.observe(el));
  if (!prefersReducedMotion && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    all(".cta a,.nav-cta,#addr,.mail .btn").forEach((el) => {
      el.onpointermove = (e) => {
        let r = el.getBoundingClientRect();
        el.style.translate =
          (e.clientX - r.left - r.width / 2) * 0.06 +
          "px " +
          (e.clientY - r.top - r.height / 2) * 0.12 +
          "px";
      };
      el.onpointerleave = () => (el.style.translate = "");
    });
  }
})();
