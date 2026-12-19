// Backdrops, drawn in code so they're crisp at any size and work offline.
// Each scene: draw(ctx, w, h) paints the background behind people.
// Optional over(ctx, w, h) paints a layer IN FRONT of people (frames, text, glass).
// Optional tone: 'sepia' tints the people to match the scene.

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function vgrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function stars(c, w, h, n, maxY, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.3 + r() * 0.7;
    circle(c, r() * w, r() * h * maxY, (0.4 + r() * 1.4) * Math.min(w, h) / 600, '#fff');
  }
  c.globalAlpha = 1;
}
function snow(c, w, h, n, seed, size = 1) {
  const r = rng(seed), u = Math.min(w, h);
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.5 + r() * 0.5;
    circle(c, r() * w, r() * h, (1 + r() * 3) * u / 500 * size, '#fff');
  }
  c.globalAlpha = 1;
}
function hills(c, w, h, y, amp, n, fill, seed) {
  const r = rng(seed);
  c.fillStyle = fill; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y);
  const step = w / n;
  for (let i = 0; i < n; i++) {
    c.quadraticCurveTo(step * (i + 0.5), y - amp * (0.4 + r()), step * (i + 1), y + amp * (r() - 0.5) * 0.4);
  }
  c.lineTo(w, h); c.closePath(); c.fill();
}
function pine(c, x, base, ht, col, snowy) {
  const wd = ht * 0.42;
  c.fillStyle = '#3b2414'; c.fillRect(x - wd * 0.06, base - ht * 0.12, wd * 0.12, ht * 0.12);
  for (let i = 0; i < 3; i++) {
    const top = base - ht + i * ht * 0.25, bot = base - ht * 0.1 - (2 - i) * ht * 0.22;
    const hw = wd * (0.55 + i * 0.22);
    c.fillStyle = col; c.beginPath(); c.moveTo(x, top); c.lineTo(x + hw, bot); c.lineTo(x - hw, bot); c.closePath(); c.fill();
    if (snowy) {
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(x, top);
      c.lineTo(x + hw * 0.35, top + (bot - top) * 0.35); c.lineTo(x - hw * 0.35, top + (bot - top) * 0.35); c.closePath(); c.fill();
    }
  }
}
function cottage(c, x, base, s, wall) {
  c.fillStyle = wall; c.fillRect(x - s * 0.5, base - s * 0.6, s, s * 0.6);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * 0.62, base - s * 0.55); c.lineTo(x, base - s * 1.05);
  c.lineTo(x + s * 0.62, base - s * 0.55); c.closePath(); c.fill();
  glow(c, x - s * 0.2, base - s * 0.3, s * 0.35, 'rgba(255,200,90,.45)');
  c.fillStyle = '#ffd36b'; c.fillRect(x - s * 0.3, base - s * 0.4, s * 0.18, s * 0.16);
  c.fillRect(x + s * 0.12, base - s * 0.4, s * 0.18, s * 0.16);
  c.fillStyle = '#4a2a1a'; c.fillRect(x - s * 0.07, base - s * 0.28, s * 0.14, s * 0.28);
}
function cloud(c, x, y, s) {
  c.fillStyle = 'rgba(255,255,255,.92)';
  [[0, 0, 1], [0.9, 0.15, 0.8], [-0.9, 0.2, 0.75], [0.4, -0.45, 0.8], [-0.4, -0.3, 0.7]].forEach(([dx, dy, r]) => {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  });
}
// Postcard-style place name in a corner
function caption(c, w, h, text, color = '#fff') {
  const u = Math.min(w, h);
  c.save(); c.font = `700 ${u * 0.075}px "Mountains of Christmas", cursive`;
  c.fillStyle = color; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = u * 0.02;
  c.textBaseline = 'top'; c.fillText(text, u * 0.05, u * 0.04); c.restore();
}
function windowsGrid(c, x, y, bw, bh, r, cols, rows, lit) {
  const cw = bw / cols, rh = bh / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (r() < lit) { c.fillStyle = r() < 0.8 ? '#ffd27a' : '#fff3c4'; c.fillRect(x + i * cw + cw * 0.25, y + j * rh + rh * 0.25, cw * 0.5, rh * 0.45); }
  }
}

const SCENES = [
  {
    id: 'egypt', name: 'Pyramids of Giza',
    draw(c, w, h) {
      const u = Math.min(w, h);
      c.fillStyle = vgrad(c, 0, h * 0.72, ['#2b1b4a', '#8c3a6b', '#e0684b', '#ffc970']); c.fillRect(0, 0, w, h);
      glow(c, w * 0.32, h * 0.6, u * 0.45, 'rgba(255,220,140,.55)');
      circle(c, w * 0.32, h * 0.6, u * 0.11, '#ffe9b0');
      hills(c, w, h, h * 0.7, h * 0.05, 4, '#c9773f', 3);
      const pyr = (cx, base, wd, ht) => {
        const ax = cx + wd * 0.08, ay = base - ht, mid = cx + wd * 0.14;
        c.fillStyle = '#e9b26a'; c.beginPath(); c.moveTo(cx - wd / 2, base); c.lineTo(ax, ay); c.lineTo(mid, base); c.fill();
        c.fillStyle = '#a8612f'; c.beginPath(); c.moveTo(mid, base); c.lineTo(ax, ay); c.lineTo(cx + wd / 2, base); c.fill();
      };
      pyr(w * 0.55, h * 0.74, u * 0.5, u * 0.3);
      pyr(w * 0.82, h * 0.76, u * 0.75, u * 0.46);
      pyr(w * 0.14, h * 0.75, u * 0.36, u * 0.22);
      c.fillStyle = vgrad(c, h * 0.74, h, ['#e7a45a', '#b9692f']); c.fillRect(0, h * 0.74, w, h * 0.26);
      // camel caravan silhouette
      c.fillStyle = '#5a2e1a';
      for (let i = 0; i < 3; i++) {
        const x = w * 0.3 + i * u * 0.07, y = h * 0.735, s = u * 0.025;
        c.beginPath(); c.ellipse(x, y - s, s * 1.1, s * 0.6, 0, 0, Math.PI * 2); c.fill();
        c.fillRect(x - s, y - s, s * 0.2, s * 1.2); c.fillRect(x + s * 0.8, y - s, s * 0.2, s * 1.2);
        c.fillRect(x + s * 0.9, y - s * 2.1, s * 0.25, s * 1.2); c.fillRect(x + s * 0.9, y - s * 2.2, s * 0.6, s * 0.3);
      }
      caption(c, w, h, 'Giza, Egypt');
    },
  },
  {
    id: 'paris', name: 'Paris at Night',
    draw(c, w, h) {
      const u = Math.min(w, h), r = rng(7);
      c.fillStyle = vgrad(c, 0, h, ['#070b26', '#1d2463', '#5b3f86', '#c0708a']); c.fillRect(0, 0, w, h);
      stars(c, w, h, 160, 0.55, 11);
      glow(c, w * 0.16, h * 0.2, u * 0.2, 'rgba(255,250,220,.35)'); circle(c, w * 0.16, h * 0.2, u * 0.06, '#fff8de');
      // rooftops
      let x = 0;
      while (x < w) {
        const bw = u * (0.08 + r() * 0.1), bh = h * (0.14 + r() * 0.12), top = h * 0.82 - bh;
        c.fillStyle = '#17142f'; c.fillRect(x, top, bw + 1, bh + h);
        c.fillStyle = '#221d45'; c.beginPath(); c.moveTo(x, top); c.lineTo(x + bw * 0.15, top - u * 0.03); c.lineTo(x + bw * 0.85, top - u * 0.03); c.lineTo(x + bw, top); c.fill();
        windowsGrid(c, x, top, bw, bh * 0.8, r, 4, 4, 0.45);
        x += bw;
      }
      // Eiffel Tower
      const cx = w * 0.8, base = h * 0.95, H = h * 0.86, bh = H * 0.3;
      const half = t => bh * Math.pow(1 - t, 2.4) + H * 0.012;
      const tower = new Path2D();
      tower.moveTo(cx - half(0), base);
      for (let t = 0; t <= 1; t += 0.02) tower.lineTo(cx - half(t), base - t * H);
      for (let t = 1; t >= 0; t -= 0.02) tower.lineTo(cx + half(t), base - t * H);
      tower.lineTo(cx + half(0), base); tower.lineTo(cx + bh * 0.45, base);
      tower.quadraticCurveTo(cx, base - H * 0.22, cx - bh * 0.45, base); tower.closePath();
      c.save(); c.shadowColor = 'rgba(255,190,80,.8)'; c.shadowBlur = u * 0.05;
      const g = c.createLinearGradient(0, base - H, 0, base); g.addColorStop(0, '#ffe39a'); g.addColorStop(1, '#d98a2b');
      c.fillStyle = g; c.fill(tower); c.restore();
      c.save(); c.clip(tower); c.strokeStyle = 'rgba(90,40,10,.55)'; c.lineWidth = u * 0.003;
      for (let k = -40; k < 40; k++) {
        c.beginPath(); c.moveTo(cx + k * u * 0.02, base - H); c.lineTo(cx + k * u * 0.02 + H, base); c.stroke();
        c.beginPath(); c.moveTo(cx + k * u * 0.02, base - H); c.lineTo(cx + k * u * 0.02 - H, base); c.stroke();
      }
      c.restore();
      c.fillStyle = '#b8681f';
      [0.2, 0.47].forEach(t => c.fillRect(cx - half(t) * 1.15, base - t * H - u * 0.012, half(t) * 2.3, u * 0.022));
      c.strokeStyle = '#ffe39a'; c.lineWidth = u * 0.004; c.beginPath(); c.moveTo(cx, base - H); c.lineTo(cx, base - H - u * 0.05); c.stroke();
      // sparkle
      const s = rng(5);
      for (let i = 0; i < 40; i++) {
        const t = s() * 0.95, sx = cx + (s() - 0.5) * 2 * half(t), sy = base - t * H;
        circle(c, sx, sy, u * 0.004, '#fff');
      }
      caption(c, w, h, 'Paris, France');
    },
  },
  {
    id: 'rome', name: 'The Colosseum',
    draw(c, w, h) {
      const u = Math.min(w, h);
      c.fillStyle = vgrad(c, 0, h * 0.8, ['#3d8fd8', '#8cc8f2', '#e3f3ff']); c.fillRect(0, 0, w, h);
      cloud(c, w * 0.2, h * 0.15, u * 0.06); cloud(c, w * 0.72, h * 0.1, u * 0.05); cloud(c, w * 0.92, h * 0.22, u * 0.04);
      const cx = w * 0.5, R = w * 0.52, top = h * 0.2, bot = h * 0.8, tiers = 4, th = (bot - top) / tiers;
      // ruined top edge: higher on left, stepping down on right
      const edge = new Path2D();
      edge.moveTo(cx - R, bot); edge.lineTo(cx - R, top);
      edge.lineTo(cx + R * 0.15, top); edge.lineTo(cx + R * 0.2, top + th * 0.5); edge.lineTo(cx + R * 0.4, top + th * 0.6);
      edge.lineTo(cx + R * 0.45, top + th * 1.2); edge.lineTo(cx + R * 0.7, top + th * 1.3); edge.lineTo(cx + R * 0.75, top + th * 2);
      edge.lineTo(cx + R, top + th * 2.1); edge.lineTo(cx + R, bot); edge.closePath();
      c.save(); c.clip(edge);
      c.fillStyle = vgrad(c, top, bot, ['#e8c995', '#c99e66']); c.fillRect(0, top, w, bot - top);
      const N = 16;
      for (let tier = 0; tier < tiers; tier++) {
        const y0 = top + tier * th;
        c.fillStyle = 'rgba(255,240,210,.6)'; c.fillRect(0, y0 + th - u * 0.012, w, u * 0.012);
        for (let i = 0; i < N; i++) {
          const a0 = -1.35 + 2.7 * i / N, a1 = -1.35 + 2.7 * (i + 1) / N;
          const x0 = cx + R * Math.sin(a0), x1 = cx + R * Math.sin(a1), aw = x1 - x0;
          const ox = x0 + aw * 0.22, ow = aw * 0.56;
          if (tier === 0) { c.fillStyle = 'rgba(90,60,30,.6)'; c.fillRect(ox + ow * 0.4, y0 + th * 0.4, ow * 0.2, th * 0.3); continue; }
          const oy = y0 + th * 0.25, oh = th * 0.6;
          c.fillStyle = '#6e4a2a'; c.beginPath(); c.moveTo(ox, oy + oh); c.lineTo(ox, oy + ow / 2);
          c.arc(ox + ow / 2, oy + ow / 2, ow / 2, Math.PI, 0); c.lineTo(ox + ow, oy + oh); c.fill();
          c.fillStyle = 'rgba(140,200,240,.35)'; c.fillRect(ox + ow * 0.1, oy + oh * 0.45, ow * 0.8, oh * 0.55);
        }
      }
      c.restore();
      c.fillStyle = vgrad(c, bot, h, ['#c6ad7d', '#9e8457']); c.fillRect(0, bot, w, h - bot);
      [[0.04, 0.95], [0.1, 0.9], [0.95, 0.93]].forEach(([fx, fb]) => {
        c.fillStyle = '#244a2a'; c.beginPath(); c.ellipse(w * fx, h * fb - u * 0.18, u * 0.04, u * 0.2, 0, 0, Math.PI * 2); c.fill();
      });
      caption(c, w, h, 'Rome, Italy');
    },
  },
  {
    id: 'northpole', name: 'The North Pole',
    draw(c, w, h) {
      const u = Math.min(w, h);
      c.fillStyle = vgrad(c, 0, h, ['#040d26', '#123063', '#2f5b8f']); c.fillRect(0, 0, w, h);
      stars(c, w, h, 140, 0.6, 21);
      // aurora
      c.save(); c.globalCompositeOperation = 'lighter';
      [['rgba(80,255,180,.22)', 0.22], ['rgba(120,140,255,.18)', 0.3], ['rgba(60,220,160,.16)', 0.16]].forEach(([col, y], k) => {
        c.strokeStyle = col; c.lineWidth = u * 0.07; c.filter = `blur(${u * 0.02}px)`;
        c.beginPath();
        for (let x = 0; x <= w; x += w / 40) c.lineTo(x, h * y + Math.sin(x / w * 6 + k * 2) * h * 0.06);
        c.stroke();
      });
      c.filter = 'none'; c.restore();
      hills(c, w, h, h * 0.66, h * 0.06, 3, '#cfe3f5', 4);
      [[0.12, 0.66], [0.27, 0.68], [0.68, 0.665], [0.86, 0.67]].forEach(([fx, fy], i) =>
        cottage(c, w * fx, h * fy, u * 0.09, ['#b3262e', '#2b6f3a', '#b3262e', '#7a3d9a'][i]));
      hills(c, w, h, h * 0.78, h * 0.04, 4, '#eef6ff', 9);
      [0.03, 0.2, 0.38, 0.62, 0.78].forEach((fx, i) => pine(c, w * fx, h * (0.8 + (i % 2) * 0.03), u * (0.22 + (i % 3) * 0.05), '#1f5a3a', true));
      // candy-cane pole + sign
      const px = w * 0.92, pw = u * 0.035, ptop = h * 0.35, pb = h * 0.95;
      c.save(); c.beginPath(); c.rect(px - pw / 2, ptop, pw, pb - ptop); c.clip();
      c.fillStyle = '#fff'; c.fillRect(px - pw / 2, ptop, pw, pb - ptop);
      c.fillStyle = '#d32f2f';
      for (let y = ptop - pw; y < pb; y += pw * 1.4) { c.beginPath(); c.moveTo(px - pw, y); c.lineTo(px + pw, y - pw); c.lineTo(px + pw, y - pw * 0.4); c.lineTo(px - pw, y + pw * 0.6); c.fill(); }
      c.restore();
      circle(c, px, ptop, pw * 0.8, '#f3c33d');
      c.save(); c.translate(px, h * 0.48); c.rotate(-0.06);
      c.fillStyle = '#6b3b1d'; c.fillRect(-u * 0.17, -u * 0.04, u * 0.17, u * 0.08);
      c.fillStyle = '#fff'; c.font = `700 ${u * 0.04}px "Mountains of Christmas", cursive`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('North Pole', -u * 0.085, u * 0.003); c.restore();
      snow(c, w, h, 220, 33);
    },
  },
  {
    id: 'fireplace', name: 'Cozy Fireplace',
    draw(c, w, h) {
      const u = Math.min(w, h), floor = h * 0.8;
      c.fillStyle = '#6e1b26'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.05)';
      for (let x = 0; x < w; x += u * 0.06) c.fillRect(x, 0, u * 0.025, floor);
      c.fillStyle = vgrad(c, floor, h, ['#6b4426', '#3d2614']); c.fillRect(0, floor, w, h - floor);
      c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += u * 0.18) c.fillRect(x, floor, 2, h);
      // window, centered and high
      const wx = w * 0.5, ww = u * 0.36, wy = h * 0.08, wh = u * 0.3;
      c.fillStyle = '#3e2412'; c.fillRect(wx - ww / 2 - u * 0.015, wy - u * 0.015, ww + u * 0.03, wh + u * 0.03);
      c.fillStyle = vgrad(c, wy, wy + wh, ['#0d1b3d', '#2f4f86']); c.fillRect(wx - ww / 2, wy, ww, wh);
      c.save(); c.beginPath(); c.rect(wx - ww / 2, wy, ww, wh); c.clip(); snow(c, w, h * 0.5, 120, 2, 0.8); c.restore();
      c.fillStyle = '#3e2412'; c.fillRect(wx - u * 0.008, wy, u * 0.016, wh); c.fillRect(wx - ww / 2, wy + wh / 2 - u * 0.008, ww, u * 0.016);
      // fireplace on the left
      const fx0 = w * 0.03, fw = Math.max(u * 0.42, w * 0.28), fy = h * 0.4;
      c.fillStyle = '#8c4a32'; c.fillRect(fx0, fy, fw, floor - fy);
      c.strokeStyle = 'rgba(40,15,10,.45)'; c.lineWidth = u * 0.003;
      for (let y = fy, row = 0; y < floor; y += u * 0.035, row++) {
        c.beginPath(); c.moveTo(fx0, y); c.lineTo(fx0 + fw, y); c.stroke();
        for (let x = fx0 + (row % 2) * u * 0.035; x < fx0 + fw; x += u * 0.07) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + u * 0.035); c.stroke(); }
      }
      const ox = fx0 + fw * 0.2, ow = fw * 0.6, oy = fy + (floor - fy) * 0.3;
      c.fillStyle = '#140805'; c.beginPath(); c.moveTo(ox, floor); c.lineTo(ox, oy + ow * 0.2);
      c.quadraticCurveTo(ox + ow / 2, oy - ow * 0.15, ox + ow, oy + ow * 0.2); c.lineTo(ox + ow, floor); c.fill();
      glow(c, ox + ow / 2, floor - u * 0.05, ow * 0.7, 'rgba(255,140,40,.6)');
      [['#ff7a1a', 1], ['#ffb02e', 0.7], ['#fff0a0', 0.4]].forEach(([col, s]) => {
        c.fillStyle = col; c.beginPath(); const fh = (floor - oy) * 0.75 * s, fb = floor - u * 0.03;
        c.moveTo(ox + ow * 0.2, fb);
        for (let k = 0; k <= 4; k++) { const tx = ox + ow * (0.25 + k * 0.125), ty = fb - fh * (k % 2 ? 0.7 : 1); c.quadraticCurveTo(tx - ow * 0.06, fb - fh * 0.3, tx, ty); c.quadraticCurveTo(tx + ow * 0.03, fb - fh * 0.3, tx + ow * 0.06, fb - fh * 0.2); }
        c.lineTo(ox + ow * 0.8, fb); c.fill();
      });
      c.fillStyle = '#3e2412'; c.fillRect(fx0 - u * 0.02, fy - u * 0.04, fw + u * 0.04, u * 0.05);
      // garland + stockings
      c.strokeStyle = '#1f5a2e'; c.lineWidth = u * 0.025; c.beginPath();
      for (let x = fx0; x <= fx0 + fw; x += fw / 4) c.quadraticCurveTo(x - fw / 8, fy + u * 0.04, x, fy);
      c.stroke();
      [0.18, 0.5, 0.82].forEach((t, i) => {
        const sx = fx0 + fw * t, sy = fy + u * 0.01, s = u * 0.05;
        c.fillStyle = ['#c62828', '#2e7d32', '#c62828'][i];
        c.beginPath(); c.moveTo(sx - s * 0.5, sy); c.lineTo(sx + s * 0.5, sy); c.lineTo(sx + s * 0.5, sy + s * 1.6);
        c.quadraticCurveTo(sx + s * 0.5, sy + s * 2.2, sx - s * 0.2, sy + s * 2.1); c.lineTo(sx - s * 0.9, sy + s * 2.1);
        c.quadraticCurveTo(sx - s * 1.2, sy + s * 1.5, sx - s * 0.5, sy + s * 1.4); c.fill();
        c.fillStyle = '#fff'; c.fillRect(sx - s * 0.6, sy, s * 1.2, s * 0.4);
      });
      // tree on the right
      const tx = w * 0.86, tb = floor + u * 0.02, th = h * 0.68;
      pine(c, tx, tb, th, '#1d5c32', false);
      const r = rng(8), cols = ['#e53935', '#fdd835', '#42a5f5', '#fff', '#ff7043'];
      for (let i = 0; i < 34; i++) {
        const t = 0.15 + r() * 0.75, y = tb - th + t * th * 0.88, hw = th * 0.42 * (0.55 + t * 0.45) * 0.8;
        const x = tx + (r() - 0.5) * 2 * hw * t;
        glow(c, x, y, u * 0.02, 'rgba(255,220,120,.35)'); circle(c, x, y, u * 0.009, cols[i % 5]);
      }
      c.save(); c.translate(tx, tb - th); c.fillStyle = '#ffd54f'; c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? u * 0.018 : u * 0.045; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.fill(); c.restore();
      [[-0.09, '#1565c0', '#fdd835'], [0.03, '#c62828', '#fff'], [0.1, '#6a1b9a', '#fdd835']].forEach(([dx, b, rib]) => {
        const s = u * 0.08, gx = tx + dx * u * 1.2 - s / 2, gy = floor + u * 0.06 - s;
        c.fillStyle = b; c.fillRect(gx, gy, s, s); c.fillStyle = rib; c.fillRect(gx + s * 0.42, gy, s * 0.16, s); c.fillRect(gx, gy + s * 0.42, s, s * 0.16);
      });
    },
  },
  {
    id: 'globe', name: 'Inside a Snow Globe',
    draw(c, w, h) {
      const u = Math.min(w, h);
      c.fillStyle = vgrad(c, 0, h, ['#7fb8e6', '#cfe6fa', '#f2f8ff']); c.fillRect(0, 0, w, h);
      hills(c, w, h, h * 0.62, h * 0.06, 3, '#e3eefa', 12);
      [[0.25, '#c62828'], [0.72, '#2e7d32']].forEach(([fx, col]) => cottage(c, w * fx, h * 0.64, u * 0.1, col));
      hills(c, w, h, h * 0.74, h * 0.04, 3, '#fff', 13);
      [0.12, 0.33, 0.62, 0.85].forEach((fx, i) => pine(c, w * fx, h * 0.78, u * (0.2 + (i % 2) * 0.06), '#2c6b45', true));
    },
    over(c, w, h) {
      const u = Math.min(w, h), cx = w / 2, cy = h * 0.42, R = Math.min(w * 0.46, h * 0.38);
      c.fillStyle = '#16213f'; c.beginPath(); c.rect(0, 0, w, h); c.arc(cx, cy, R, 0, Math.PI * 2, true); c.fill('evenodd');
      c.save(); c.beginPath(); c.rect(0, 0, w, h); c.arc(cx, cy, R, 0, Math.PI * 2, true); c.clip('evenodd'); stars(c, w, h, 120, 1, 44); c.restore();
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
      snow(c, w, h, 260, 77, 1.1);
      const g = c.createRadialGradient(cx, cy, R * 0.7, cx, cy, R); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(210,235,255,.45)');
      c.fillStyle = g; c.fillRect(cx - R, cy - R, R * 2, R * 2);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = R * 0.05; c.lineCap = 'round';
      c.beginPath(); c.arc(cx, cy, R * 0.86, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
      c.lineWidth = R * 0.025; c.beginPath(); c.arc(cx, cy, R * 0.86, Math.PI * 1.52, Math.PI * 1.6); c.stroke();
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = u * 0.006; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
      // wooden base
      const by = cy + R * 0.82, bw = R * 1.5;
      c.fillStyle = vgrad(c, by, by + R * 0.35, ['#8d5a2b', '#5a3416']);
      c.beginPath(); c.moveTo(cx - bw / 2, by); c.lineTo(cx + bw / 2, by); c.lineTo(cx + bw * 0.6, by + R * 0.33); c.lineTo(cx - bw * 0.6, by + R * 0.33); c.fill();
      c.fillStyle = '#d4a940'; c.fillRect(cx - bw * 0.52, by, bw * 1.04, R * 0.04);
    },
  },
  {
    id: 'space', name: 'On the Moon',
    draw(c, w, h) {
      const u = Math.min(w, h);
      c.fillStyle = vgrad(c, 0, h, ['#000', '#07061c', '#130a2e']); c.fillRect(0, 0, w, h);
      glow(c, w * 0.3, h * 0.3, u * 0.5, 'rgba(120,60,200,.25)');
      stars(c, w, h, 320, 0.85, 5);
      // Earth
      const ex = w * 0.82, ey = h * 0.24, er = u * 0.16;
      glow(c, ex, ey, er * 1.5, 'rgba(90,170,255,.35)');
      circle(c, ex, ey, er, '#1e63c6');
      c.save(); c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#3fa45b';
      [[-0.3, -0.2, 0.45, 0.3], [0.35, 0.25, 0.35, 0.4], [-0.1, 0.55, 0.3, 0.15]].forEach(([dx, dy, rx, ry]) => { c.beginPath(); c.ellipse(ex + dx * er, ey + dy * er, rx * er, ry * er, 0.5, 0, Math.PI * 2); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,.7)';
      [[0, -0.55, 0.6, 0.08], [0.2, 0.05, 0.5, 0.06], [-0.4, 0.35, 0.4, 0.06]].forEach(([dx, dy, rx, ry]) => { c.beginPath(); c.ellipse(ex + dx * er, ey + dy * er, rx * er, ry * er, -0.2, 0, Math.PI * 2); c.fill(); });
      const sh = c.createLinearGradient(ex - er, 0, ex + er, 0); sh.addColorStop(0.5, 'rgba(0,0,20,0)'); sh.addColorStop(1, 'rgba(0,0,20,.7)');
      c.fillStyle = sh; c.fillRect(ex - er, ey - er, er * 2, er * 2); c.restore();
      // Saturn
      const sx = w * 0.12, sy = h * 0.2, sr = u * 0.05;
      circle(c, sx, sy, sr, '#e6c27a');
      c.strokeStyle = 'rgba(240,215,160,.9)'; c.lineWidth = sr * 0.18; c.beginPath(); c.ellipse(sx, sy, sr * 2, sr * 0.5, -0.35, 0, Math.PI * 2); c.stroke();
      // moon surface
      c.fillStyle = vgrad(c, h * 0.7, h, ['#b8b8c0', '#6f6f7a']);
      c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.78); c.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.76); c.lineTo(w, h); c.fill();
      const r = rng(19);
      for (let i = 0; i < 16; i++) {
        const x = r() * w, y = h * (0.8 + r() * 0.18), rr = u * (0.015 + r() * 0.04);
        c.fillStyle = 'rgba(70,70,80,.45)'; c.beginPath(); c.ellipse(x, y, rr, rr * 0.35, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(230,230,240,.35)'; c.beginPath(); c.ellipse(x, y + rr * 0.12, rr * 0.8, rr * 0.22, 0, 0, Math.PI); c.fill();
      }
      // flag
      const fx = w * 0.12, fb = h * 0.82;
      c.fillStyle = '#ddd'; c.fillRect(fx, fb - u * 0.28, u * 0.008, u * 0.28);
      c.fillStyle = '#c62828'; c.fillRect(fx + u * 0.008, fb - u * 0.28, u * 0.16, u * 0.1);
      c.fillStyle = '#fff'; c.font = `700 ${u * 0.045}px "Mountains of Christmas", cursive`; c.textBaseline = 'middle';
      c.fillText('Ho Ho Ho', fx + u * 0.018, fb - u * 0.23);
    },
  },
  {
    id: 'beach', name: 'Tropical Christmas',
    draw(c, w, h) {
      const u = Math.min(w, h), sea = h * 0.56, sand = h * 0.72;
      c.fillStyle = vgrad(c, 0, sea, ['#1e9be0', '#7fd0f5', '#d8f3ff']); c.fillRect(0, 0, w, sea);
      glow(c, w * 0.2, h * 0.16, u * 0.3, 'rgba(255,250,200,.6)'); circle(c, w * 0.2, h * 0.16, u * 0.07, '#fffbe0');
      cloud(c, w * 0.62, h * 0.14, u * 0.045); cloud(c, w * 0.85, h * 0.25, u * 0.035);
      c.fillStyle = vgrad(c, sea, sand, ['#0a74b8', '#22b5c9', '#6fe0d8']); c.fillRect(0, sea, w, sand - sea);
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = u * 0.004;
      for (let y = sea + u * 0.03; y < sand; y += u * 0.035) { c.beginPath(); for (let x = 0; x <= w; x += u * 0.04) c.lineTo(x, y + Math.sin(x / (u * 0.05) + y) * u * 0.004); c.stroke(); }
      c.fillStyle = vgrad(c, sand, h, ['#ffe6ad', '#f0c27f']);
      c.beginPath(); c.moveTo(0, h); c.lineTo(0, sand); c.quadraticCurveTo(w * 0.5, sand - h * 0.03, w, sand + h * 0.02); c.lineTo(w, h); c.fill();
      const palm = (bx, by, lean, ht) => {
        const tx = bx + lean * ht * 0.45, ty = by - ht;
        c.strokeStyle = '#7a5230'; c.lineWidth = ht * 0.05; c.lineCap = 'round';
        c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + lean * ht * 0.05, by - ht * 0.6, tx, ty); c.stroke();
        c.fillStyle = '#2f8a3c';
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + (i - 3) * 0.55, L = ht * 0.5;
          const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.5 + L * 0.35;
          c.beginPath(); c.moveTo(tx, ty);
          c.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.7 - L * 0.1, ex, ey);
          c.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.4, tx, ty); c.fill();
        }
        circle(c, tx, ty + ht * 0.03, ht * 0.03, '#5a3a1a');
        // string lights on the trunk
        for (let k = 1; k < 8; k++) { const t = k / 8; circle(c, bx + (tx - bx) * t * t, by - ht * t, ht * 0.012, ['#ff5252', '#ffd740', '#40c4ff'][k % 3]); }
      };
      palm(w * 0.08, h * 0.95, 0.6, h * 0.75);
      palm(w * 0.93, h * 0.97, -0.55, h * 0.68);
      // sand snowman, of course
      const sx = w * 0.24, sb = h * 0.93, s = u * 0.05;
      circle(c, sx, sb - s, s * 1.2, '#f3cf8e'); circle(c, sx, sb - s * 2.8, s * 0.85, '#f5d498'); circle(c, sx, sb - s * 4.1, s * 0.6, '#f7d9a1');
      c.fillStyle = '#d32f2f'; c.beginPath(); c.moveTo(sx - s * 0.6, sb - s * 4.4); c.quadraticCurveTo(sx, sb - s * 5.8, sx + s * 0.9, sb - s * 5); c.lineTo(sx + s * 0.6, sb - s * 4.4); c.fill();
      c.fillStyle = '#fff'; c.fillRect(sx - s * 0.65, sb - s * 4.5, s * 1.3, s * 0.2); circle(c, sx + s * 0.95, sb - s * 5, s * 0.15, '#fff');
      caption(c, w, h, 'Christmas in Paradise');
    },
  },
  {
    id: 'nyc', name: 'New York Fireworks',
    draw(c, w, h) {
      const u = Math.min(w, h), r = rng(31);
      c.fillStyle = vgrad(c, 0, h, ['#050716', '#141a45', '#3a2a5c']); c.fillRect(0, 0, w, h);
      stars(c, w, h, 80, 0.4, 9);
      c.save(); c.globalCompositeOperation = 'lighter';
      [[0.2, 0.2, '#ff4d6d'], [0.5, 0.12, '#ffd166'], [0.78, 0.22, '#4cc9f0'], [0.35, 0.33, '#80ff72'], [0.92, 0.1, '#f72585']].forEach(([fx, fy, col]) => {
        const x = w * fx, y = h * fy, R = u * (0.09 + r() * 0.06);
        glow(c, x, y, R * 1.2, col + '33');
        c.strokeStyle = col; c.lineWidth = u * 0.004; c.lineCap = 'round';
        for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.25, y + Math.sin(a) * R * 0.25); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.stroke(); circle(c, x + Math.cos(a) * R * 1.08, y + Math.sin(a) * R * 1.08, u * 0.004, '#fff'); }
      });
      c.restore();
      const ground = h * 0.92;
      let x = -u * 0.02;
      while (x < w) {
        const bw = u * (0.06 + r() * 0.08), bh = h * (0.2 + r() * 0.3), top = ground - bh;
        c.fillStyle = ['#10112a', '#171838', '#1d1f45'][Math.floor(r() * 3)]; c.fillRect(x, top, bw + 1, bh);
        windowsGrid(c, x, top + u * 0.01, bw, bh, r, 4, Math.floor(bh / (u * 0.03)), 0.4);
        x += bw;
      }
      // Empire State-ish tower
      const ex = w * 0.16, eb = ground; c.fillStyle = '#0d0e24';
      [[0.16, 0.45], [0.11, 0.58], [0.07, 0.66], [0.04, 0.72], [0.015, 0.8]].forEach(([hw, t]) => c.fillRect(ex - hw * u, eb - t * h, hw * 2 * u, t * h));
      c.fillRect(ex - u * 0.003, eb - h * 0.88, u * 0.006, h * 0.08);
      windowsGrid(c, ex - u * 0.11, eb - h * 0.58, u * 0.22, h * 0.56, r, 7, 20, 0.5);
      glow(c, ex, eb - h * 0.72, u * 0.06, 'rgba(255,60,60,.5)');
      c.fillStyle = vgrad(c, ground, h, ['#0d0e24', '#05060f']); c.fillRect(0, ground, w, h - ground);
      caption(c, w, h, 'New York City');
    },
  },
  {
    id: 'magazine', name: 'Magazine Cover',
    draw(c, w, h) {
      c.fillStyle = vgrad(c, 0, h, ['#d3122f', '#a00c24', '#6e0818']); c.fillRect(0, 0, w, h);
      glow(c, w / 2, h * 0.5, Math.max(w, h) * 0.5, 'rgba(255,200,200,.35)');
    },
    over(c, w, h) {
      const u = Math.min(w, h), pad = u * 0.04;
      c.save(); c.textBaseline = 'top'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = u * 0.01;
      c.fillStyle = '#fff'; c.font = `400 ${u * 0.2}px "Abril Fatface", Georgia, serif`; c.textAlign = 'center';
      c.fillText('MERRY', w / 2, pad * 0.6);
      c.font = `600 ${u * 0.026}px "Fredoka", sans-serif`; c.textAlign = 'left';
      c.fillText('DECEMBER 2026', pad, pad); c.textAlign = 'right'; c.fillText('THE HOLIDAY ISSUE', w - pad, pad);
      const lines = [['EXCLUSIVE', 'How they ate 47 cookies'], ['NAUGHTY OR NICE?', 'The verdict is in'], ['STYLE', 'Best ugly sweater of the year']];
      c.textAlign = 'left';
      lines.forEach(([a, b], i) => {
        const y = h * 0.36 + i * u * 0.12;
        c.fillStyle = '#ffd54f'; c.font = `600 ${u * 0.028}px "Fredoka", sans-serif`; c.fillText(a, pad, y);
        c.fillStyle = '#fff'; c.font = `500 ${u * 0.032}px "Fredoka", sans-serif`; c.fillText(b, pad, y + u * 0.035, w * 0.25);
      });
      c.textAlign = 'right'; c.fillStyle = '#ffd54f'; c.font = `400 ${u * 0.075}px "Abril Fatface", Georgia, serif`;
      c.fillText('PERSON', w - pad, h * 0.42); c.fillText('OF THE', w - pad, h * 0.42 + u * 0.08); c.fillText('YEAR', w - pad, h * 0.42 + u * 0.16);
      c.restore();
      const bx = w - pad - u * 0.14, by = h * 0.7;
      c.fillStyle = '#fff'; c.fillRect(bx, by, u * 0.14, u * 0.08);
      const r = rng(3); c.fillStyle = '#000';
      for (let x = bx + u * 0.008; x < bx + u * 0.13; x += u * 0.004) if (r() > 0.4) c.fillRect(x, by + u * 0.008, u * 0.0025, u * 0.064);
    },
  },
  {
    id: 'wanted', name: 'Wanted Poster', tone: 'sepia',
    draw(c, w, h) {
      const u = Math.min(w, h);
      c.fillStyle = '#e9d3a0'; c.fillRect(0, 0, w, h);
      const r = rng(14);
      for (let i = 0; i < 18; i++) glow(c, r() * w, r() * h, u * (0.05 + r() * 0.15), 'rgba(140,90,30,.12)');
      const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,50,10,.6)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    },
    over(c, w, h) {
      const u = Math.min(w, h), ink = '#3b2210';
      c.strokeStyle = ink; c.lineWidth = u * 0.008; c.strokeRect(u * 0.03, u * 0.03, w - u * 0.06, h - u * 0.06);
      c.lineWidth = u * 0.003; c.strokeRect(u * 0.045, u * 0.045, w - u * 0.09, h - u * 0.09);
      c.save(); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'top';
      c.font = `400 ${u * 0.17}px "Rye", Georgia, serif`; c.fillText('WANTED', w / 2, u * 0.05);
      c.font = `400 ${u * 0.04}px "Rye", Georgia, serif`;
      c.textAlign = 'left'; c.fillText('FOR EATING', u * 0.08, h * 0.42); c.fillText('ALL THE', u * 0.08, h * 0.42 + u * 0.05); c.fillText('COOKIES', u * 0.08, h * 0.42 + u * 0.1);
      c.textAlign = 'right'; c.fillText('REWARD:', w - u * 0.08, h * 0.42); c.fillText('ONE GLASS', w - u * 0.08, h * 0.42 + u * 0.05); c.fillText('OF MILK', w - u * 0.08, h * 0.42 + u * 0.1);
      c.restore();
    },
  },
];
