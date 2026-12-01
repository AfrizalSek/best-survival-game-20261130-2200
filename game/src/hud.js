// hud.js — HUD di atas canvas: bar health/hunger, hari + jam, inventory, menu craft.
import { VIEW_W, VIEW_H, RECIPES } from './config.js';
import { canCraft } from './craft.js';

function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 6); ctx.fill();
  ctx.fillStyle = '#222'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label + ' ' + value, x + 6, y + h - 5);
}
export function drawHUD(ctx, state) {
  // Panel atas.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.roundRect(12, 10, 560, 86, 10); ctx.fill();
  bar(ctx, 24, 22, 240, 20, state.health / 100, '#e8384f', '❤', Math.round(state.health));
  bar(ctx, 24, 50, 240, 20, state.hunger / 100, '#f5a623', '🍗', Math.round(state.hunger));
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('HARI ' + state.day, 290, 40);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = state.darkness > 0.55 ? '#c99aff' : '#ffd23f';
  ctx.fillText(state.darkness > 0.55 ? '🌙 MALAM — PENUNGGU AKTIF' : state.darkness > 0.3 ? '🌇 SENJA' : '☀️ SIANG', 290, 64);
  // Jam hari (progress bar).
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(290, 74, 220, 8);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(290, 74, 220 * (state.dayT / 75), 8);
  // Skor bertahan.
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('⏱ ' + Math.round(state.time) + ' dtk', VIEW_W - 24, 34);
  if (state.rain) { ctx.fillStyle = '#7dd7ff'; ctx.fillText('🌧 BADAI HUJAN', VIEW_W - 24, 60); }
  if (state.audio.muted) { ctx.fillStyle = '#ccc'; ctx.fillText('🔇 MUTE (M)', VIEW_W - 24, 84); }
  // Inventory strip bawah.
  const items = [
    { icon: '🪵', name: 'Kayu', n: state.inv.wood },
    { icon: '🪨', name: 'Batu', n: state.inv.stone },
    { icon: '🐟', name: 'Ikan', n: state.inv.fish },
    { icon: '🔱', name: 'Tombak', n: state.inv.spear },
  ];
  const bw = 150, gap = 10, total = items.length * bw + (items.length - 1) * gap;
  let x = (VIEW_W - total) / 2;
  const y = VIEW_H - 64;
  ctx.textAlign = 'left';
  items.forEach((it, i) => {
    ctx.fillStyle = state.selected === i ? 'rgba(255,210,63,0.85)' : 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.roundRect(x, y, bw, 52, 8); ctx.fill();
    ctx.fillStyle = state.selected === i ? '#111' : '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(it.icon + ' ' + it.name, x + 10, y + 24);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('x' + it.n + '   [' + (i + 1) + ']', x + 10, y + 46);
    x += bw + gap;
  });
  // Menu craft.
  if (state.craftOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.beginPath(); ctx.roundRect(36, 130, 520, 300, 12); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🔨 CRAFT — tekan 1-4', 296, 168);
    ctx.textAlign = 'left';
    RECIPES.forEach((r, i) => {
      const ok = canCraft(state, r);
      const ry = 200 + i * 52;
      ctx.fillStyle = ok ? '#7dff8a' : '#888';
      ctx.font = 'bold 20px sans-serif';
      const cost = Object.entries(r.cost).map(([k, v]) => v + ' ' + k).join(' + ');
      ctx.fillText('[' + r.key + '] ' + r.name + ' — ' + cost, 66, ry);
      ctx.fillStyle = '#ddd'; ctx.font = '16px sans-serif';
      ctx.fillText(r.desc + (ok ? '  ✓ BISA' : '  ✗ kurang bahan'), 66, ry + 22);
    });
    ctx.fillStyle = '#ccc'; ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('C tutup  •  Kayu: api vs pagar — pilih satu!', 296, 410);
  }
  // Hint bawah.
  if (!state.craftOpen && !state.over && state.started) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WASD gerak • Klik tebang/pancing/serang • E kumpul • C craft • P jeda • M suara', 640, VIEW_H - 76);
  }
  // Banner (mis. HARI 3 BERTAHAN).
  if (state.banner) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.roundRect(390, 200, 500, 70, 12); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.banner, 640, 246);
  }
  // Layar awal.
  if (!state.started) {
    ctx.fillStyle = 'rgba(4,10,24,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏝 PULAU SENJA', 640, 210);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Bertahanlah sebagai nelayan di pulau tropis', 640, 260);
    ctx.font = '20px sans-serif'; ctx.fillStyle = '#ddd';
    ctx.fillText('Siang: tebang palem, pancing ikan, pecah batu. Malam: penunggu datang —', 640, 310);
    ctx.fillText('nyalakan api unggun atau bangun pagar. Lapar menggerus nyawa.', 640, 340);
    ctx.fillStyle = '#7dff8a'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('▶ Klik / tekan tombol apa saja untuk mulai', 640, 420);
    ctx.fillStyle = '#ccc'; ctx.font = '17px sans-serif';
    ctx.fillText('WASD gerak • Klik tebang/serang • E kumpul • C craft • P jeda • M suara', 640, 470);
  }
  // Jeda.
  if (state.paused && state.started && !state.over) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⏸ JEDA — tekan P', 640, 360);
  }
  // Game over.
  if (state.over) {
    ctx.fillStyle = 'rgba(10,0,0,0.75)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ff5a4e'; ctx.font = 'bold 56px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('☠ KAMU TIDAK BERTAHAN', 640, 300);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Bertahan ' + (state.day - 1) + ' hari penuh • Kayu ' + state.inv.wood + ' • Ikan ' + state.inv.fish, 640, 360);
    ctx.fillStyle = '#7dff8a'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Tekan R untuk main lagi', 640, 430);
  }
}
