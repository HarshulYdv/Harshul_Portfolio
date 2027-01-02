(() => {
  const {
    inputWeights: w,
    outputWeights: v,
    hiddenBias: b,
    outputBias: c,
    examples: samples,
  } = digitModel;
  const el = (id) => document.getElementById(id),
    board = el("board"),
    g = board.getContext("2d"),
    h = el("brain").getContext("2d"),
    param = el("param"),
    out = el("out");
  const palette = ["#154c3a", "#ad452e", "#735298", "#8e701b", "#16678c"];
  let mode = 0,
    data = [],
    drag = false,
    idx = 2,
    seed = 15;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Dense hidden layer with ReLU activation and a softmax output.
  function predict(x) {
    const dot = (a, m, z) => z.map((t, j) => a.reduce((s, n, i) => s + n * m[i][j], t));
    const hidden = dot(x, w, b).map((n) => Math.max(0, n)),
      scores = dot(hidden, v, c),
      top = scores.indexOf(Math.max(...scores));
    const exp = scores.map((t) => Math.exp(t - scores[top])),
      sum = exp.reduce((a, b) => a + b);
    const empty = !x.some(Boolean);
    out.textContent = empty
      ? "Waiting for a digit"
      : "Prediction   " + top + "   ·   " + (100 / sum).toFixed(1) + "%";
    h.fillStyle = "#e1e9d7";
    h.fillRect(0, 0, 800, 260);
    h.fillStyle = "#153c2b";
    x.forEach((n, i) => {
      h.globalAlpha = 0.08 + 0.92 * n;
      h.fillRect(28 + (i % 8) * 21, 45 + Math.floor(i / 8) * 21, 19, 19);
    });
    hidden.forEach((n, i) => {
      h.globalAlpha = 0.1 + (empty ? 0 : (0.9 * n) / Math.max(1, ...hidden));
      h.beginPath();
      h.arc(254 + (i % 4) * 40, 28 + Math.floor(i / 4) * 29, 10, 0, 7);
      h.fill();
    });
    h.globalAlpha = 1;
    h.font = "22px monospace";
    exp.forEach((n, i) => {
      h.fillText(i, 464, 27 + 24 * i);
      h.fillRect(494, 14 + 24 * i, empty ? 2 : 2 + (266 * n) / sum, 14);
    });
  }
  // Crop each sketch, preserve its proportions and pool into 64 input cells.
  function read() {
    const pixels = g.getImageData(0, 0, 480, 480).data;
    let l = 480,
      t = 480,
      r = 0,
      d = 0;
    for (let i = 3; i < pixels.length; i += 4)
      if (pixels[i] > 30) {
        let x = (i >> 2) % 480,
          y = Math.floor(i / 1920);
        l = Math.min(x, l);
        t = Math.min(y, t);
        r = Math.max(x, r);
        d = Math.max(y, d);
      }
    let a = Array(64).fill(0);
    if (r > l) {
      const width = Math.max(r - l, (d - t) * 0.78),
        height = Math.max(d - t, width * 0.88);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 8; i++) {
          let mass = 0;
          for (let u = 0; u < 18; u++)
            for (let z = 0; z < 18; z++) {
              const x = Math.round((l + r) / 2 + ((i + u / 18) / 8 - 0.5) * width * 1.34),
                y = Math.round((t + d) / 2 + ((j + z / 18) / 8 - 0.5) * height * 1.04);
              if (x >= 0 && x < 480 && y >= 0 && y < 480)
                mass += pixels[(x + y * 480) * 4 + 3] / 255;
            }
          a[j * 8 + i] = Math.min(1, mass / 235);
        }
    }
    predict(a);
  }
  function digit() {
    const a = samples[idx++ % 10];
    g.clearRect(0, 0, 480, 480);
    a.forEach((n, i) => {
      g.fillStyle = "rgba(205,239,155," + n + ")";
      g.fillRect((i % 8) * 60, Math.floor(i / 8) * 60, 60, 60);
    });
    predict(a);
    board.dataset.sample = "yes";
  }
  const dist = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  // Recompute the decision surface or cluster centroids after each interaction.
  function plot() {
    const k = +param.value;
    el("value").textContent = k;
    g.clearRect(0, 0, 480, 480);
    if (mode === 1) {
      for (let y = 0; y < 480; y += 8)
        for (let x = 0; x < 480; x += 8) {
          const a = data
            .map((p) => [dist({ x, y }, p), p.group])
            .sort((a, b) => a[0] - b[0])
            .slice(0, k);
          g.fillStyle = a.reduce((n, p) => n + p[1], 0) > k / 2 ? "#ffcfb0" : "#cae8bd";
          g.fillRect(x, y, 8, 8);
        }
      out.textContent =
        data.length + " points · Next point " + (data.length % 2 ? "orange" : "green");
    } else {
      let centers = Array.from({ length: k }, (_, i) => data[Math.floor((i * data.length) / k)]);
      let steps = 0;
      for (; steps < 40; steps++) {
        data.forEach((p) => {
          const ds = centers.map((c) => dist(c, p));
          p.group = ds.indexOf(Math.min(...ds));
        });
        const next = centers.map((c, i) => {
          let a = data.filter((p) => p.group === i);
          return a.length
            ? {
                x: a.reduce((s, p) => s + p.x, 0) / a.length,
                y: a.reduce((s, p) => s + p.y, 0) / a.length,
              }
            : c;
        });
        if (next.every((p, i) => dist(p, centers[i]) < 0.001)) break;
        centers = next;
      }
      g.fillStyle = "#eef1e7";
      g.fillRect(0, 0, 480, 480);
      for (const p of data) {
        g.strokeStyle = palette[p.group] + "50";
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(centers[p.group].x, centers[p.group].y);
        g.stroke();
      }
      for (const c of centers) {
        g.strokeStyle = "#142b21";
        g.lineWidth = 3;
        g.strokeRect(c.x - 11, c.y - 11, 22, 22);
      }
      out.textContent =
        data.length + " points · " + new Set(data.map((p) => p.group)).size + " groups";
    }
    for (const p of data) {
      g.fillStyle = palette[p.group];
      g.beginPath();
      g.arc(p.x, p.y, mode === 1 ? 8 : 5, 0, 7);
      g.fill();
    }
  }
  function dataset() {
    data = Array.from({ length: mode === 1 ? 26 : 96 }, (_, i) => {
      const a = i % (mode === 1 ? 2 : 3);
      return {
        x:
          mode === 1
            ? 154 + 172 * a + 290 * (rand() - 0.5)
            : [122, 338, 215][a] + 185 * (rand() - 0.5),
        y: mode === 1 ? 35 + rand() * 410 : [130, 211, 350][a] + 185 * (rand() - 0.5),
        group: a,
      };
    });
    plot();
  }
  function add(x, y) {
    if (data.length < 180) {
      data.push({ x, y, group: data.length % 2 });
      plot();
    } else out.textContent = "180 points · Reset to start again";
  }
  function mark(e, start) {
    const r = board.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 480) / r.width,
      y = ((e.clientY - r.top) * 480) / r.height;
    if (mode) {
      if (start) add(x, y);
      return;
    }
    if (board.dataset.sample === "yes") {
      g.clearRect(0, 0, 480, 480);
      board.dataset.sample = "no";
    }
    g.strokeStyle = "#cdef9b";
    g.lineWidth = 52;
    g.lineCap = "round";
    g.lineJoin = "round";
    if (start) {
      g.beginPath();
      g.moveTo(x, y);
    }
    g.lineTo(x + 0.01, y);
    g.stroke();
  }
  board.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    board.setPointerCapture(e.pointerId);
    drag = true;
    mark(e, true);
  };
  board.onpointermove = (e) => {
    if (drag && !mode && e.isPrimary) mark(e, false);
  };
  board.onlostpointercapture = () => {
    drag = false;
    if (!mode) read();
  };
  param.oninput = plot;
  el("sampleLab").onclick = () => (mode ? add(24 + 432 * rand(), 24 + 432 * rand()) : digit());
  el("resetLab").onclick = () => {
    if (mode) dataset();
    else {
      g.clearRect(0, 0, 480, 480);
      read();
    }
  };
  const buttons = [...document.querySelectorAll(".choices button")];
  function choose(i) {
    mode = i;
    buttons.forEach((a, j) => a.setAttribute("aria-pressed", i === j));
    el("labtitle").textContent = ["What did you draw?", "Nearest neighbors", "K-means"][i];
    el("hint").textContent = [
      "Draw a single digit from 0 to 9. The network reads an 8 × 8 grid when you lift your finger.",
      "Tap to add alternating classes. Change the number of neighbors that vote on each patch of color.",
      "Tap to add points. Change the number of groups and watch the centers move.",
    ][i];
    el("legend").textContent = [
      "From left to right — input, 32 hidden neurons and scores for digits 0–9.",
      "Small neighborhoods follow local details. Larger ones smooth the boundary.",
      "Each square marks the mean of its group. Lines connect points to their nearest center.",
    ][i];
    el("brain").hidden = el("credit").hidden = !!mode;
    el("tuning").hidden = !mode;
    board.style.touchAction = mode ? "pan-y" : "none";
    el("sampleLab").textContent = mode ? "Add a point" : "Try a sample";
    el("resetLab").textContent = mode ? "New dataset" : "Clear";
    el("paramName").textContent = i === 1 ? "Neighbors" : "Clusters";
    param.min = i === 1 ? 1 : 2;
    param.max = i === 1 ? 15 : 5;
    param.step = i === 1 ? 2 : 1;
    param.value = 3;
    if (mode) dataset();
    else digit();
  }
  buttons.forEach((btn, i) => (btn.onclick = () => choose(i)));
  choose(0);
})();
