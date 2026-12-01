// render.js — gambar dunia pulau: laut, pasir, palem, api, karakter, ancaman, hujan.
import { VIEW_W, VIEW_H, WORLD, SEA, SAND } from './config.js';
import { threatDirection } from './threats.js';

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
}
function skyColor(state) {
  const d = state.darkness;
  if (d < 0.3) return mix('#7ec8e8', '#f7b267', Math.min(1, d * 2));
  return mix('#f7b267', '#0d2036', (d - 0.3) / 0.7);
}
export function drawWorld(ctx, state) {
  const d = state.darkness;
  // Langit/laut.
  ctx.fillStyle = skyColor(state);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = mix(SEA.colorDay, SEA.colorNight, d);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Ombak.
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 90 + i * 95 + Math.sin(state.time * 0.8 + i) * 6;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + state.time + i) * 5);
    ctx.stroke();
  }
  // Pulau pasir.
  ctx.fillStyle = mix(SAND.colorDay, SAND.colorNight, d);
  ctx.beginPath(); ctx.ellipse(WORLD.cx, WORLD.cy, WORLD.rx, WORLD.ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(WORLD.cx, WORLD.cy, WORLD.rx, WORLD.ry, 0, 0, Math.PI * 2); ctx.stroke();
  // Matahari / bulan.
  const sunX = 1080, sunY = 90;
  if (d < 0.6) {
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,77,0.25)'; ctx.beginPath(); ctx.arc(sunX, sunY, 66, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#e8ecf5'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8cede'; ctx.beginPath(); ctx.arc(sunX - 12, sunY - 8, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Titik pancing (laut).
  for (const s of state.world.fishSpots) {
    ctx.fillStyle = 'rgba(125,215,255,0.8)';
    ctx.beginPath(); ctx.arc(s.x, s.y + Math.sin(state.time * 2 + s.bob) * 3, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🐟', s.x, s.y + 7);
  }
  // Semak buah.
  for (const b of state.world.bushes) {
    ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.arc(b.x, b.y, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5a4e';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(b.x - 10 + i * 10, b.y - 4 + (i % 2) * 8, 4, 0, Math.PI * 2); ctx.fill(); }
  }
  // Batu.
  for (const r of state.world.rocks) {
    ctx.fillStyle = '#8d99a6'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6c7885'; ctx.beginPath(); ctx.ellipse(r.x - 6, r.y - 4, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Pagar.
  for (const f of state.world.fences) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(f.x - 34, f.y - 26, 68, 10); ctx.fillRect(f.x - 34, f.y - 6, 68, 10);
    ctx.fillRect(f.x - 30, f.y - 34, 8, 48); ctx.fillRect(f.x + 22, f.y - 34, 8, 48);
  }
  // Api unggun.
  if (state.world.fire) drawFire(ctx, state.world.fire, state.time);
  // Palem.
  for (const p of state.world.palms) drawPalm(ctx, p, state.time, d);
  // Hiu + penunggu.
  for (const t of state.threats) {
    if (t.kind === 'shark') drawShark(ctx, t, state.time);
    else drawWraith(ctx, t, state.time);
  }
  // Nelayan (BESAR).
  drawPlayer(ctx, state);
  // Hujan.
  if (state.rain) {
    ctx.strokeStyle = 'rgba(180,200,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 137 + state.time * 300) % 1320 - 20, y = (i * 89 + state.time * 500) % 760 - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke();
    }
  }
  // Kegelapan malam (di atas dunia, di bawah HUD).
  if (d > 0.05) {
    ctx.fillStyle = 'rgba(6,12,28,' + (d * 0.55).toFixed(2) + ')';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Lingkaran cahaya api.
    if (state.world.fire) {
      const f = state.world.fire;
      const g = ctx.createRadialGradient(f.x, f.y - 10, 10, f.x, f.y - 10, 190);
      g.addColorStop(0, 'rgba(255,170,60,0.55)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y - 10, 190, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Angka melayang.
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (1.4 - f.life) * 40);
    ctx.globalAlpha = 1;
  }
  // Indikator tepi layar: arah ancaman.
  const dir = threatDirection(state);
  if (dir && dir.dist > 160) {
    const ang = Math.atan2(dir.y, dir.x);
    const ex = 640 + Math.cos(ang) * 560, ey = 360 + Math.sin(ang) * 290;
    ctx.fillStyle = dir.kind === 'shark' ? '#7dd7ff' : '#c99aff';
    ctx.beginPath(); ctx.arc(ex, ey, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
    ctx.fillText(dir.kind === 'shark' ? '🦈' : '👁', ex, ey + 8);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText('BAHAYA', ex, ey + 44);
  }
}
function drawFire(ctx, f, t) {
  ctx.fillStyle = '#6b6f75';
  ctx.beginPath(); ctx.ellipse(f.x, f.y + 8, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(f.x - 26, f.y - 2, 52, 7); ctx.fillRect(f.x - 26, f.y + 4, 52, 7);
  const fl = 36 + Math.sin(t * 9) * 8;
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(f.x - 18, f.y); ctx.quadraticCurveTo(f.x, f.y - fl - 18, f.x + 18, f.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(f.x - 10, f.y); ctx.quadraticCurveTo(f.x, f.y - fl, f.x + 10, f.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🔥 API UNGGUN', f.x, f.y + 34);
}
function drawPalm(ctx, p, t, d) {
  const sway = Math.sin(t * 1.2 + p.sway) * 6;
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + 10, p.y - 50, p.x + sway, p.y - 88); ctx.stroke();
  ctx.fillStyle = d > 0.5 ? '#1d5c2e' : '#2f9e44';
  for (let i = 0; i < 6; i++) {
    const a = -0.4 - i * 0.45 + Math.sin(t + p.sway) * 0.05;
    ctx.beginPath(); ctx.ellipse(p.x + sway + Math.cos(a) * 34, p.y - 88 + Math.sin(a) * 18, 36, 9, a, 0, Math.PI * 2); ctx.fill();
  }
}
function drawShark(ctx, s, t) {
  const bob = Math.sin(t * 3) * 4;
  ctx.fillStyle = '#5a6b7d';
  ctx.beginPath(); ctx.ellipse(s.x, s.y + bob, 52, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s.x - 48, s.y + bob); ctx.lineTo(s.x - 72, s.y + bob - 14); ctx.lineTo(s.x - 72, s.y + bob + 12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s.x - 6, s.y + bob - 14); ctx.lineTo(s.x + 10, s.y + bob - 34); ctx.lineTo(s.x + 22, s.y + bob - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x + 34, s.y + bob - 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(s.x + 36, s.y + bob - 4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff5a4e'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🦈 HIU', s.x, s.y + bob - 44);
}
function drawWraith(ctx, w, t) {
  const bob = Math.sin(t * 4) * 5;
  ctx.fillStyle = 'rgba(120,60,180,0.9)';
  ctx.beginPath(); ctx.moveTo(w.x, w.y - 52 + bob);
  ctx.quadraticCurveTo(w.x + 26, w.y - 20 + bob, w.x + 18, w.y + 18 + bob);
  ctx.lineTo(w.x - 18, w.y + 18 + bob);
  ctx.quadraticCurveTo(w.x - 26, w.y - 20 + bob, w.x, w.y - 52 + bob);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(w.x - 8, w.y - 30 + bob, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w.x + 8, w.y - 30 + bob, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff2d55';
  ctx.beginPath(); ctx.arc(w.x - 8, w.y - 30 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w.x + 8, w.y - 30 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c99aff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('👁 PENUNGGU', w.x, w.y - 62 + bob);
}
function drawPlayer(ctx, state) {
  const p = state.player;
  const bob = Math.sin(p.walk) * 3;
  const hurt = p.hurt > 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.25, 1.25);
  if (hurt) ctx.globalAlpha = 0.6 + Math.sin(state.time * 30) * 0.3;
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 6, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Kaki.
  ctx.fillStyle = '#5a3a1e';
  const step = Math.sin(p.walk) * 10;
  ctx.fillRect(-16 + step, -18, 12, 22); ctx.fillRect(4 - step, -18, 12, 22);
  // Badan (kaus nelayan).
  ctx.fillStyle = '#e8503a';
  ctx.beginPath(); ctx.roundRect(-24, -62 + bob, 48, 48, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-24, -40 + bob, 48, 6);
  // Kepala + topi jerami.
  ctx.fillStyle = '#f2c184';
  ctx.beginPath(); ctx.arc(0, -74 + bob, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c97a';
  ctx.beginPath(); ctx.ellipse(0, -88 + bob, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a13b'; ctx.beginPath(); ctx.arc(0, -88 + bob, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-7 * p.dir, -76 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7 * p.dir, -76 + bob, 2.5, 0, Math.PI * 2); ctx.fill();
  // Tombak di tangan.
  if (p.hasSpear || p.swing > 0) {
    ctx.save();
    ctx.translate(26 * p.dir, -40 + bob);
    ctx.rotate(p.swing > 0 ? -0.9 * p.dir : -0.5 * p.dir);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = '#cfd6dd';
    ctx.beginPath(); ctx.moveTo(-7, -52); ctx.lineTo(0, -72); ctx.lineTo(7, -52); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Nama + label.
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('NELAYAN  •  HARI ' + state.day, p.x, p.y - 140);
}
