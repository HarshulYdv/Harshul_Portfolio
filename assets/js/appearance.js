// Restore the saved preference before the first paint. Storage may be blocked.
try {
  if (localStorage.getItem("hy-mode") === "dark") document.documentElement.dataset.theme = "dark";
} catch {}
