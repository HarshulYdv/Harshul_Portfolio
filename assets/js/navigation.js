// Separate thresholds prevent flicker during small scroll reversals.
(() => {
  const header = document.querySelector("header.bar");
  function syncHeader() {
    if (scrollY > 48) header.classList.add("compact");
    else if (scrollY < 12) header.classList.remove("compact");
  }
  addEventListener("scroll", syncHeader, { passive: true });
  addEventListener("pageshow", syncHeader);
  syncHeader();
})();

// Measure links after the document has loaded and when the viewport changes.

(() => {
  const tabs = document.querySelector(".bar .tabs"),
    links = [...tabs.querySelectorAll("a")];
  const page = tabs.querySelector('[aria-current="page"]') || links[0],
    contact = links.at(-1);
  const pill = document.createElement("span");
  pill.className = "nav-glass";
  pill.setAttribute("aria-hidden", "true");
  tabs.prepend(pill);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let selected,
    flight,
    pressed = false,
    waiting = false,
    timer;
  function place(link, animate = true) {
    const box = tabs.getBoundingClientRect(),
      r = link.getBoundingClientRect();
    const x = r.left - box.left,
      w = r.width,
      old = pill.getBoundingClientRect();
    const dx = old.left - box.left + old.width / 2 - (x + w / 2);
    flight?.cancel();
    selected?.classList.remove("selected");
    selected = link;
    link.classList.add("selected");
    pill.style.width = w + "px";
    pill.style.transform = "translateX(" + x + "px)";
    if (!animate || reduced.matches || !old.width) return;
    const move = (offset, sx, sy) => ({
      transform: "translateX(" + (x + offset) + "px) scale(" + sx + "," + sy + ")",
    });
    flight = pill.animate(
      [
        move(dx, old.width / w, old.height / pill.offsetHeight),
        { ...move(dx * 0.54, 1 + Math.min(0.32, Math.abs(dx) / 450), 0.88), offset: 0.3 },
        { ...move(-Math.sign(dx) * 1.4, 0.975, 1.035), offset: 0.75 },
        move(0, 1, 1),
      ],
      { duration: 390, easing: "cubic-bezier(.24,.76,.34,1)" },
    );
  }
  function sync() {
    const atEnd =
      document.querySelector("#contact").getBoundingClientRect().top < innerHeight * 0.52 ||
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    if (atEnd) waiting = false;
    if (atEnd) page.removeAttribute("aria-current");
    else page.setAttribute("aria-current", "page");
    if (atEnd) contact.setAttribute("aria-current", "location");
    else contact.removeAttribute("aria-current");
    const target = atEnd ? contact : page;
    if (!waiting && !pressed && target !== selected) place(target);
  }
  function linkOf(e) {
    return e.target.closest("a");
  }
  function plain(e) {
    return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0;
  }
  tabs.addEventListener("pointerdown", (e) => {
    const a = linkOf(e);
    if (!a || !plain(e)) return;
    pressed = true;
    place(a);
  });
  function release() {
    if (pressed) {
      pressed = false;
      setTimeout(sync, 120);
    }
  }
  addEventListener("pointercancel", release);
  addEventListener("pointerup", release);
  tabs.addEventListener("click", (e) => {
    const a = linkOf(e);
    if (!a || !plain(e)) return;
    pressed = false;
    waiting = true;
    clearTimeout(timer);
    timer = setTimeout(() => {
      waiting = false;
      sync();
    }, 1200);
    if (selected !== a) place(a);
    if (a !== contact)
      try {
        sessionStorage.setItem(
          "hy-glide",
          JSON.stringify([a.href, links.indexOf(page), Date.now()]),
        );
      } catch {}
  });
  let from;
  try {
    const [url, i, stamp] = JSON.parse(sessionStorage.getItem("hy-glide") || "[]");
    sessionStorage.removeItem("hy-glide");
    if (url === location.href && Date.now() - stamp < 2000) from = links[i];
  } catch {}
  place(from || page, false);
  if (from && from !== page) place(page);
  addEventListener("scroll", sync, { passive: true });
  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      pressed = waiting = false;
    }
    sync();
  });
  addEventListener("resize", () => place(selected, false));
  document.fonts.ready.then(() => {
    if (Math.abs(selected.getBoundingClientRect().width - parseFloat(pill.style.width)) > 0.5)
      place(selected, false);
  });
})();
