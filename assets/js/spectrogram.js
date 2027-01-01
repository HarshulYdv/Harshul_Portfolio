(function () {
  function clamp(v) {
    return Math.max(0, Math.min(1, v));
  }
  function onView(el, fn) {
    new IntersectionObserver(
      function (es) {
        fn(es[0].isIntersecting);
      },
      { threshold: 0.2 },
    ).observe(el);
  }
  // Mel spectrogram demo
  (function () {
    var cv = document.getElementById("logc");
    if (!cv) return;
    var cx = cv.getContext("2d"),
      W = cv.width,
      H = cv.height,
      N = 72,
      R = 22,
      T = 9000,
      B = Math.round(N * 0.52),
      box = document.getElementById("logd"),
      vt = document.getElementById("logv"),
      last = "",
      vis = false,
      raf = 0;
    function rnd(i, j) {
      var x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      return x - Math.floor(x);
    }
    function S(i, j) {
      var v = 0.08 + 0.14 * rnd(i, j) + 0.12 * Math.max(0, 1 - (j / R) * 1.6);
      if (i >= B) {
        var h = 0;
        [3, 6, 9, 12, 15].forEach(function (r) {
          h += Math.exp(-Math.pow(j - r, 2) / 0.8);
        });
        v += 0.55 * h * (0.8 + 0.2 * rnd(i, 5)) + 0.25 * Math.max(0, 1 - (j / R) * 1.2);
      }
      return Math.min(1, v);
    }
    var stops = [
      [29, 33, 26],
      [86, 104, 58],
      [195, 207, 169],
      [243, 242, 236],
    ];
    function col(v) {
      var p = v * 3,
        k = Math.min(2, Math.floor(p)),
        f = p - k;
      return (
        "rgb(" +
        [0, 1, 2]
          .map(function (c) {
            return Math.round(stops[k][c] + (stops[k + 1][c] - stops[k][c]) * f);
          })
          .join(",") +
        ")"
      );
    }
    function amp(i, t) {
      var a = 0.12 + 0.08 * Math.sin(i * 0.9 + t * 0.004) + 0.06 * rnd(i, Math.floor(t / 90));
      if (i >= B)
        a +=
          0.55 *
          (0.6 + 0.4 * Math.sin(i * 2.3 + t * 0.03)) *
          (0.7 + 0.3 * rnd(i, Math.floor(t / 70)));
      return Math.min(1, a);
    }
    function frame(t) {
      var ph = t % T,
        m = ph < 3000 ? 0 : ph < 5200 ? (ph - 3000) / 2200 : 1,
        cs = getComputedStyle(document.documentElement),
        acc = cs.getPropertyValue("--accent").trim() || "#1D211A",
        hot = cs.getPropertyValue("--hot").trim() || "#56683A",
        cw = W / N,
        ch = H / R;
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < N; i++) {
        var x = i * cw;
        if (i / N < m) {
          for (var j = 0; j < R; j++) {
            cx.fillStyle = col(S(i, j));
            cx.fillRect(x, H - (j + 1) * ch, cw + 0.5, ch + 0.5);
          }
        } else {
          var a = amp(i, t) * H * 0.5;
          cx.fillStyle = i >= B ? hot : acc;
          cx.fillRect(x + cw * 0.2, H / 2 - a, cw * 0.6, Math.max(2, 2 * a));
        }
      }
      if (m > 0 && m < 1) {
        cx.fillStyle = hot;
        cx.fillRect(m * W, 0, 2, H);
      }
      if (ph >= 5200) {
        cx.strokeStyle = hot;
        cx.globalAlpha = 0.55 + 0.45 * Math.sin(ph * 0.012);
        cx.lineWidth = 3;
        cx.strokeRect(B * cw, 2, W - B * cw - 2, H - 4);
        cx.globalAlpha = 1;
      }
      var s =
        ph < 3000
          ? "Listening…"
          : ph < 5200
            ? "Converting to Mel spectrogram…"
            : "Chainsaw detected";
      if (s !== last) {
        last = s;
        vt.textContent = s;
        box.classList.toggle("hit", ph >= 5200);
      }
    }
    function loop(t) {
      if (!vis) return;
      frame(t);
      raf = requestAnimationFrame(loop);
    }
    if (prefersReducedMotion) {
      frame(5600);
      return;
    }
    onView(cv, function (v) {
      vis = v;
      cancelAnimationFrame(raf);
      if (v) raf = requestAnimationFrame(loop);
    });
  })();
})();
