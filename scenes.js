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


// Real photo backdrops (free Unsplash photos, see bg/CREDITS.txt)
const PHOTOS = [
  ['tree-lights', 'Christmas Tree', 'christmas', ''],
  ['stockings', 'Stockings', 'christmas', ''],
  ['northern-lights', 'Northern Lights', 'christmas', 'The Arctic'],
  ['winter-sunset', 'Winter Sunset', 'christmas', ''],
  ['alpine-snow', 'Alpine Snow', 'christmas', 'The Alps'],
  ['paris', 'Paris', 'travel', 'Paris, France'],
  ['giza', 'Pyramids', 'travel', 'Giza, Egypt'],
  ['rome', 'Colosseum', 'travel', 'Rome, Italy'],
  ['venice', 'Venice', 'travel', 'Venice, Italy'],
  ['santorini', 'Santorini', 'travel', 'Santorini, Greece'],
  ['taj-mahal', 'Taj Mahal', 'travel', 'Agra, India'],
  ['new-york', 'New York', 'travel', 'New York City'],
  ['times-square', 'Times Square', 'travel', 'Times Square, NYC'],
  ['london', 'London', 'travel', 'London, England'],
  ['space', 'Space Station', 'fun', 'Low Earth Orbit'],
  ['liftoff', 'Liftoff!', 'fun', ''],
  ['moon', 'The Moon', 'fun', 'Next to the Moon'],
];
const IMGS = {};
const imagesReady = Promise.all(PHOTOS.map(([id]) => new Promise(r => {
  const im = new Image(); im.onload = im.onerror = () => r(); im.src = 'bg/' + id + '.jpg'; IMGS[id] = im;
})));
function cover(c, w, h, id) {
  const im = IMGS[id];
  if (!im || !im.naturalWidth) { c.fillStyle = '#1b2d5c'; c.fillRect(0, 0, w, h); return; }
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
  c.drawImage(im, (w - im.naturalWidth * s) / 2, (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
}
function label(c, w, h, text) {
  if (!text) return;
  const u = Math.min(w, h);
  c.save(); c.font = `italic 700 ${u * 0.055}px "Playfair Display", Georgia, serif`; c.fillStyle = '#fff';
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = u * 0.025; c.textBaseline = 'top'; c.textAlign = 'left';
  c.fillText(text, u * 0.04, u * 0.035); c.restore();
}
const SCENES = [
  ...PHOTOS.map(([id, name, cat, place]) => ({ id, name, cat, draw(c, w, h) { cover(c, w, h, id); label(c, w, h, place); } })),
  {
    id: 'globe', name: 'Snow Globe', cat: 'fun',
    draw(c, w, h) { cover(c, w, h, 'winter-sunset'); },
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
    id: 'magazine', name: 'Magazine Cover', cat: 'fun',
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
    id: 'wanted', name: 'Wanted Poster', cat: 'fun', tone: 'sepia',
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
