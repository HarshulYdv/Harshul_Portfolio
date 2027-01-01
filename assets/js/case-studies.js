(() => {
  const $ = (q) => document.querySelector(q),
    all = (q) => document.querySelectorAll(q);
  function bind(id, fn) {
    const el = $(id);
    if (!el) return;
    el.oninput = () => fn(el.selectedIndex);
    el.oninput();
  }
  bind("#fleet", (i) => {
    $("#reading").textContent = [
      "Normal range · Continue monitoring",
      "Isolation Forest · Inspect equipment",
      "EfficientNetB0 · Review image",
    ][i];
    $(".pipe").style.opacity = i === 2 ? 0.5 : 1;
  });
  bind("#leaf", (i) => {
    $(".leaf g").style.opacity = i ? 0 : 1;
    $("#plant").textContent = i ? "Example class · healthy" : "Example class · leaf spot";
  });
  bind(
    "#quiz",
    (i) =>
      ($("#lesson").textContent = [
        "",
        "Correct · Next topic — evaluating classification",
        "Regression predicts numbers. Review supervised learning.",
      ][i]),
  );
  bind("#heat", () => ($(".heat").style.opacity = $("#heat").value / 100));
  let blocked = false;
  if ($("#policy"))
    $("#policy").onclick = () => {
      blocked = !blocked;
      $("#chain").classList.toggle("flag", blocked);
      all("#chain li").forEach((el, i) => {
        el.classList.toggle("on", blocked);
        el.querySelector("i").textContent = blocked ? (i === 3 ? "Blocked" : "Allowed") : "";
      });
      $("#policy").textContent = blocked ? "Reset simulation" : "Simulate external transfer";
    };
})();
