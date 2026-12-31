(() => {
  const q = (s) => document.querySelector(s),
    d = q("#palette"),
    input = d.querySelector("input"),
    list = d.querySelector("section");
  const items = [
    ["Home", "index.html"],
    ["Projects", "projects.html"],
    ["AI Playground", "playground.html"],
    ["About Harshul", "about.html"],
    ["Contact", "#contact"],
    ["Download résumé", () => q(".nav-cta").click()],
    ["Toggle theme · Light / dark mode", () => q("#theme").click()],
    [
      "Copy email",
      () => {
        location.hash = "contact";
        q("#copy").click();
      },
    ],
    ["GitHub", "https://github.com/HarshulYdv"],
    ["LinkedIn", q(".mail a[href*=linkedin]").href],
    ["Railway Predictive Maintenance", "railway.html"],
    ["Illegal Logging Detection", "logging.html"],
    ["Deepfake Detection", "deepfake.html"],
    ["Crop Disease Detection", "crops.html"],
    ["AgentGuard", "agentguard.html"],
    ["Competency Gap Platform", "competency.html"],
  ];
  function results() {
    list.replaceChildren();
    for (const [name, action] of items) {
      if (
        !(name + (name === "Download résumé" ? " cv" : ""))
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .includes(
            input.value
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .trim(),
          )
      )
        continue;
      const b = document.createElement("button");
      b.textContent = name;
      b.onclick = () => {
        d.close();
        if (typeof action === "function") action();
        else location.href = action;
      };
      list.append(b);
    }
    if (!list.children.length) list.textContent = "No matches. Try “projects” or “email”.";
  }
  function open() {
    input.value = "";
    results();
    d.showModal();
    input.focus();
  }
  input.oninput = results;
  d.querySelector("header button").onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (d.open) d.close();
      else open();
      return;
    }
    if (!d.open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      d.close();
      return;
    }
    if (e.key === "Enter" && e.target === input) {
      e.preventDefault();
      list.firstElementChild?.click();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      const opts = [input, ...list.children],
        i = opts.indexOf(document.activeElement);
      opts[(i + opts.length + (e.key === "ArrowDown" ? 1 : -1)) % opts.length].focus();
    }
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      try {
        const mode = localStorage.getItem("hy-mode");
        if (mode && mode !== document.documentElement.dataset.theme) q("#theme").click();
      } catch {}
    }
  });
})();
