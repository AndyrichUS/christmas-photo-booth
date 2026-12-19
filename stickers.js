// Live face stickers: finds faces with MediaPipe and draws hats, antlers, beards and shades on them.
window.Stickers = (() => {
  const STYLES = ['santa', 'reindeer', 'fullsanta', 'elf', 'shades'];
  let detector = null, loading = null, tracked = [], lastDet = 0;
  const dc = document.createElement('canvas'), dctx = dc.getContext('2d', { willReadFrequently: true });

  function init() {
    if (loading) return loading;
    const base = new URL('lib/mediapipe/', location.href).href;
    loading = import(base + 'vision_bundle.mjs').then(async ({ FilesetResolver, FaceDetector }) => {
      const files = await FilesetResolver.forVisionTasks(base + 'wasm');
      const opts = d => ({ baseOptions: { modelAssetPath: base + 'face.tflite', delegate: d }, runningMode: 'VIDEO', minDetectionConfidence: 0.45 });
      try { detector = await FaceDetector.createFromOptions(files, opts('GPU')); }
      catch (e) { detector = await FaceDetector.createFromOptions(files, opts('CPU')); }
    }).catch(e => { console.warn('Face stickers unavailable', e); });
    return loading;
  }

  // Run detection on the booth output (already cropped and mirrored), about 12 times a second.
  function update(src, W, H) {
    if (!detector) return tracked;
    const now = performance.now(); if (now - lastDet < 80) return tracked; lastDet = now;
    const dw = 640, dh = Math.round(640 * H / W); dc.width = dw; dc.height = dh; dctx.drawImage(src, 0, 0, dw, dh);
    let res; try { res = detector.detectForVideo(dc, now); } catch (e) { return tracked; }
    const k = W / dw, fresh = [];
    for (const d of res.detections || []) {
      const b = d.boundingBox, kp = (d.keypoints || []).map(p => ({ x: p.x * W, y: p.y * H }));
      if (kp.length < 4) continue;
      const [e1, e2, nose, mouth] = kp, L = e1.x < e2.x ? e1 : e2, R = e1.x < e2.x ? e2 : e1;
      const f = { x: (b.originX + b.width / 2) * k, y: (b.originY + b.height / 2) * k, w: b.width * k, h: b.height * k,
        a: Math.atan2(R.y - L.y, R.x - L.x), ex: (L.x + R.x) / 2, ey: (L.y + R.y) / 2, ed: Math.hypot(R.x - L.x, R.y - L.y), nose, mouth };
      const px = dctx.getImageData(Math.max(0, Math.min(dw - 1, Math.round(nose.x / k - b.width * 0.22))), Math.max(0, Math.min(dh - 1, Math.round(nose.y / k))), 1, 1).data;
      f.skin = `rgb(${px[0]},${px[1]},${px[2]})`;
      fresh.push(f);
    }
    // smooth movement by matching each new face to the nearest tracked face
    const next = [];
    for (const f of fresh) {
      let best = null, bd = Infinity;
      for (const t of tracked) { const dd = Math.hypot(t.x - f.x, t.y - f.y); if (dd < bd && dd < f.w) { bd = dd; best = t; } }
      if (best) {
        const m = 0.55, lerp = (a, b) => a + (b - a) * m;
        ['x', 'y', 'w', 'h', 'ex', 'ey', 'ed'].forEach(p => best[p] = lerp(best[p], f[p]));
        best.a = lerp(best.a, f.a); best.nose = f.nose; best.mouth = f.mouth; best.skin = f.skin; best.miss = 0;
        tracked.splice(tracked.indexOf(best), 1); next.push(best);
      } else { f.miss = 0; f.id = Math.random(); next.push(f); }
    }
    tracked.forEach(t => { if (++t.miss < 4) next.push(t); });
    next.sort((a, b) => a.x - b.x);
    return (tracked = next);
  }
  function reset() { tracked = []; }

  // ---------- art, in face-local units (u = face width, origin = face centre, y down) ----------
  const local = (c, f, fn) => { c.save(); c.translate(f.x, f.y); c.rotate(f.a); fn(c, f.w, f); c.restore(); };
  const grad = (c, x0, y0, x1, y1, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  function fluff(c, x, y, w, h) {
    c.fillStyle = grad(c, 0, y - h / 2, 0, y + h / 2, '#ffffff', '#dcdcdc');
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x - w / 2 + h / 2 + i * (w - h) / 8, y - h * 0.15, h * 0.32, 0, Math.PI * 2); c.fill(); }
  }
  function santaHat(c, u, f) {
    const by = -f.h * 0.5 - u * 0.02;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = u * 0.06; c.shadowOffsetY = u * 0.03;
    c.fillStyle = grad(c, -u * 0.6, by, u * 0.7, by - u, '#ff3b3b', '#a3000f');
    c.beginPath(); c.moveTo(-u * 0.6, by);
    c.bezierCurveTo(-u * 0.5, by - u * 0.85, u * 0.25, by - u * 1.15, u * 0.78, by - u * 0.6);
    c.bezierCurveTo(u * 0.55, by - u * 0.6, u * 0.45, by - u * 0.4, u * 0.6, by); c.closePath(); c.fill(); c.restore();
    c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.moveTo(u * 0.1, by); c.bezierCurveTo(u * 0.2, by - u * 0.5, u * 0.5, by - u * 0.6, u * 0.78, by - u * 0.6); c.lineTo(u * 0.6, by); c.fill();
    fluff(c, 0, by, u * 1.35, u * 0.26);
    const g = c.createRadialGradient(u * 0.76, by - u * 0.64, 0, u * 0.8, by - u * 0.6, u * 0.15); g.addColorStop(0, '#fff'); g.addColorStop(1, '#d6d6d6');
    c.fillStyle = g; c.beginPath(); c.arc(u * 0.8, by - u * 0.6, u * 0.14, 0, Math.PI * 2); c.fill();
  }
  function beard(c, u, f) {
    const toL = p => { const dx = p.x - f.x, dy = p.y - f.y, ca = Math.cos(-f.a), sa = Math.sin(-f.a); return { x: dx * ca - dy * sa, y: dx * sa + dy * ca }; };
    const n = toL(f.nose), m = toL(f.mouth), top = n.y + (m.y - n.y) * 0.45;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = u * 0.05;
    c.fillStyle = grad(c, 0, top, 0, top + u, '#ffffff', '#d9d9d9');
    c.beginPath(); c.moveTo(-u * 0.56, top - u * 0.15);
    c.bezierCurveTo(-u * 0.62, top + u * 0.55, -u * 0.25, top + u * 0.95, 0, top + u * 1.0);
    c.bezierCurveTo(u * 0.25, top + u * 0.95, u * 0.62, top + u * 0.55, u * 0.56, top - u * 0.15);
    c.bezierCurveTo(u * 0.35, top + u * 0.12, -u * 0.35, top + u * 0.12, -u * 0.56, top - u * 0.15); c.fill();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 14; i++) { const t = i / 13, x = (t - 0.5) * u * 1.0, y = top + u * (0.25 + Math.sin(t * Math.PI) * 0.62); c.beginPath(); c.arc(x, y, u * 0.12, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#c9c9c9'; c.beginPath(); c.ellipse(m.x, m.y + u * 0.02, u * 0.14, u * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = grad(c, 0, n.y, 0, m.y, '#ffffff', '#e2e2e2');
    [-1, 1].forEach(s => { c.beginPath(); c.ellipse(n.x + s * u * 0.15, top - u * 0.02, u * 0.19, u * 0.08, s * 0.25, 0, Math.PI * 2); c.fill(); });
  }
  function antlers(c, u, f) {
    const by = -f.h * 0.48;
    [-1, 1].forEach(s => {
      c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(s * u * 0.52, by + u * 0.12, u * 0.2, u * 0.09, s * -0.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e8b9a0'; c.beginPath(); c.ellipse(s * u * 0.52, by + u * 0.12, u * 0.12, u * 0.045, s * -0.6, 0, Math.PI * 2); c.fill();
      const path = () => {
        c.beginPath(); c.moveTo(s * u * 0.22, by);
        c.quadraticCurveTo(s * u * 0.3, by - u * 0.5, s * u * 0.62, by - u * 1.05);
        c.moveTo(s * u * 0.3, by - u * 0.42); c.quadraticCurveTo(s * u * 0.55, by - u * 0.48, s * u * 0.75, by - u * 0.62);
        c.moveTo(s * u * 0.45, by - u * 0.72); c.quadraticCurveTo(s * u * 0.4, by - u * 0.92, s * u * 0.38, by - u * 1.05);
        c.moveTo(s * u * 0.25, by - u * 0.18); c.quadraticCurveTo(s * u * 0.1, by - u * 0.32, s * u * 0.08, by - u * 0.45);
      };
      c.lineCap = 'round'; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = u * 0.05;
      c.strokeStyle = '#6b3d1f'; c.lineWidth = u * 0.1; path(); c.stroke(); c.restore();
      c.strokeStyle = '#a8703f'; c.lineWidth = u * 0.04; path(); c.stroke();
    });
  }
  function redNose(c, f) {
    const r = f.w * 0.11, g = c.createRadialGradient(f.nose.x, f.nose.y, 0, f.nose.x, f.nose.y, r * 3);
    g.addColorStop(0, 'rgba(255,40,40,.5)'); g.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = g; c.fillRect(f.nose.x - r * 3, f.nose.y - r * 3, r * 6, r * 6);
    const g2 = c.createRadialGradient(f.nose.x - r * 0.3, f.nose.y - r * 0.3, r * 0.1, f.nose.x, f.nose.y, r);
    g2.addColorStop(0, '#ff8a8a'); g2.addColorStop(0.4, '#e01020'); g2.addColorStop(1, '#8a0010');
    c.fillStyle = g2; c.beginPath(); c.arc(f.nose.x, f.nose.y, r, 0, Math.PI * 2); c.fill();
  }
  function elf(c, u, f) {
    [-1, 1].forEach(s => {
      c.fillStyle = f.skin || '#f1c3a0'; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = u * 0.015;
      c.beginPath(); c.moveTo(s * u * 0.45, -u * 0.12); c.quadraticCurveTo(s * u * 0.75, -u * 0.3, s * u * 0.95, -u * 0.55);
      c.quadraticCurveTo(s * u * 0.72, -u * 0.05, s * u * 0.47, u * 0.12); c.closePath(); c.fill(); c.stroke();
    });
    const by = -f.h * 0.5;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = u * 0.06;
    c.fillStyle = grad(c, -u * 0.5, by, u * 0.5, by - u, '#2fa84f', '#0f5b27');
    c.beginPath(); c.moveTo(-u * 0.58, by); c.quadraticCurveTo(-u * 0.2, by - u * 1.1, u * 0.05, by - u * 1.25);
    c.quadraticCurveTo(u * 0.35, by - u * 1.2, u * 0.5, by - u * 1.0); c.quadraticCurveTo(u * 0.15, by - u * 0.9, u * 0.58, by); c.closePath(); c.fill(); c.restore();
    c.fillStyle = grad(c, 0, by - u * 0.12, 0, by + u * 0.1, '#e53935', '#a3121a'); c.beginPath(); c.roundRect(-u * 0.64, by - u * 0.12, u * 1.28, u * 0.22, u * 0.06); c.fill();
    c.fillStyle = '#ffd54f'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * u * 0.25, by - u * 0.01, u * 0.04, 0, Math.PI * 2); c.fill(); }
    const g = c.createRadialGradient(u * 0.47, by - u * 1.02, 0, u * 0.5, by - u * 1.0, u * 0.1); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, '#d4a017');
    c.fillStyle = g; c.beginPath(); c.arc(u * 0.5, by - u * 0.98, u * 0.09, 0, Math.PI * 2); c.fill();
  }
  function shades(c, f) {
    c.save(); c.translate(f.ex, f.ey); c.rotate(f.a); const e = f.ed;
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = e * 0.1;
    [-1, 1].forEach(s => {
      c.fillStyle = grad(c, 0, -e * 0.3, 0, e * 0.35, '#2b2b35', '#050507');
      c.beginPath(); c.moveTo(s * e * 0.08, -e * 0.25); c.lineTo(s * e * 0.95, -e * 0.3); c.quadraticCurveTo(s * e * 0.95, e * 0.4, s * e * 0.5, e * 0.38);
      c.quadraticCurveTo(s * e * 0.12, e * 0.35, s * e * 0.08, -e * 0.25); c.fill();
    });
    c.shadowBlur = 0; c.strokeStyle = '#111'; c.lineWidth = e * 0.08; c.beginPath(); c.moveTo(-e * 0.12, -e * 0.2); c.quadraticCurveTo(0, -e * 0.28, e * 0.12, -e * 0.2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * e * 0.62, -e * 0.08, e * 0.12, e * 0.05, -0.5, 0, Math.PI * 2); c.fill(); });
    c.restore();
  }
  function drawOne(c, f, style) {
    if (style === 'santa') local(c, f, santaHat);
    else if (style === 'fullsanta') { local(c, f, beard); local(c, f, santaHat); }
    else if (style === 'reindeer') { local(c, f, antlers); redNose(c, f); }
    else if (style === 'elf') local(c, f, elf);
    else if (style === 'shades') { shades(c, f); local(c, f, santaHat); }
  }
  // Each face in a group gets a different style, starting from `start`.
  function draw(c, faces, start) { faces.forEach((f, i) => drawOne(c, f, STYLES[(start + i) % STYLES.length])); }

  return { init, update, draw, reset, STYLES };
})();
