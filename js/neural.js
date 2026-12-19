// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

/* Hero background: a drifting brain-graph of hubs and nodes with signals
   travelling along edges. Pauses off-screen and when the tab is hidden;
   draws one still frame when the user prefers reduced motion. */
(function () {
  'use strict';
  var cv = document.getElementById('neural');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce =
    window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var W = 0;
  var H = 0;
  var nodes = [];
  var pulses = [];
  var mouse = { x: -9999, y: -9999 };
  var raf = 0;
  var visible = true;
  var light = false;

  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }
  function build() {
    var rect = cv.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(24, Math.min(72, Math.round((W * H) / 16000)));
    var hubs = Math.max(4, Math.round(count / 9));
    nodes = [];
    for (var i = 0; i < count; i++) {
      var hub = i < hubs;
      nodes.push({
        x: rnd(0, W),
        y: rnd(0, H),
        vx: rnd(-0.12, 0.12),
        vy: rnd(-0.12, 0.12),
        r: hub ? rnd(3.4, 5) : rnd(1.2, 2.3),
        hub: hub,
        ph: rnd(0, 6.28),
      });
    }
    pulses = [];
  }
  function maxD() {
    return Math.min(190, Math.max(110, W / 7));
  }
  function frame(ts) {
    ctx.clearRect(0, 0, W, H);
    var D = maxD();
    var base = light ? '194,65,12' : '249,115,22';
    var warm = light ? '217,119,6' : '251,191,36';
    var i, j, a, b;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      if (!reduce) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -20) a.x = W + 20;
        else if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20;
        else if (a.y > H + 20) a.y = -20;
        var dx = a.x - mouse.x;
        var dy = a.y - mouse.y;
        var dd = dx * dx + dy * dy;
        if (dd < 14000 && dd > 1) {
          var f = 0.6 / Math.sqrt(dd);
          a.x += dx * f;
          a.y += dy * f;
        }
      }
    }
    ctx.lineWidth = 1;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j];
        var ex = a.x - b.x;
        var ey = a.y - b.y;
        var d = Math.sqrt(ex * ex + ey * ey);
        var lim = a.hub || b.hub ? D * 1.35 : D;
        if (d < lim) {
          var al = (1 - d / lim) * (a.hub || b.hub ? 0.4 : 0.22);
          ctx.strokeStyle = 'rgba(' + base + ',' + al.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          if (!reduce && pulses.length < 14 && Math.random() < 0.0009) {
            pulses.push({ a: a, b: b, t: 0, s: rnd(0.006, 0.012) });
          }
        }
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      var glow = a.hub ? 0.5 + 0.5 * Math.sin((ts || 0) / 900 + a.ph) : 0;
      if (a.hub) {
        var g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, 26);
        g.addColorStop(
          0,
          'rgba(' + base + ',' + (0.35 + glow * 0.25).toFixed(2) + ')'
        );
        g.addColorStop(1, 'rgba(' + base + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 26, 0, 6.283);
        ctx.fill();
      }
      ctx.fillStyle = a.hub
        ? 'rgba(' + warm + ',0.95)'
        : 'rgba(' + base + ',0.7)';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, 6.283);
      ctx.fill();
    }
    for (i = pulses.length - 1; i >= 0; i--) {
      var p = pulses[i];
      p.t += p.s;
      if (p.t >= 1) {
        pulses.splice(i, 1);
        continue;
      }
      var px = p.a.x + (p.b.x - p.a.x) * p.t;
      var py = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.fillStyle = 'rgba(' + warm + ',0.95)';
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, 6.283);
      ctx.fill();
    }
    if (!reduce && visible && !document.hidden)
      raf = requestAnimationFrame(frame);
    else raf = 0;
  }
  function start() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function theme() {
    light = document.documentElement.getAttribute('data-theme') === 'light';
    if (reduce) frame(0);
  }
  build();
  theme();
  frame(0);
  if (!reduce) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        if (visible) start();
      }).observe(cv);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) start();
    });
    cv.parentNode.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    cv.parentNode.addEventListener('pointerleave', function () {
      mouse.x = mouse.y = -9999;
    });
  }
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      build();
      if (reduce) frame(0);
    }, 150);
  });
  document.addEventListener('ua:theme', theme);
})();
