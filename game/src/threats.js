// threats.js — hiu di laut, penunggu pulau di malam hari, hujan/badai.
import { WORLD } from './config.js';
import { hurtPlayer } from './player.js';
import { addFloater } from './world.js';

export function spawnThreat(state, kind, x, y) {
  const base = kind === 'shark'
    ? { kind, x, y, hp: 30, speed: 70, dmg: 10, r: 34 }
    : { kind, x, y, hp: 20, speed: 55, dmg: 12, r: 26 };
  state.threats.push(base);
  return base;
}
export function updateThreats(state, dt) {
  const p = state.player;
  const night = state.darkness > 0.55;
  // Hiu: patroli laut siang hari, dekati pantai saat pemain di air dangkal.
  if (!state.shark && state.dayT > 5) {
    state.shark = spawnThreat(state, 'shark', WORLD.cx + WORLD.rx + 90, WORLD.cy + 60);
  }
  if (state.shark) {
    const s = state.shark;
    const tx = p.x, ty = Math.min(p.y, WORLD.cy + WORLD.ry + 30);
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
    s.x += (dx / d) * s.speed * dt * (night ? 1.4 : 0.8);
    s.y += (dy / d) * s.speed * dt * 0.5;
    s.x = Math.max(40, Math.min(1240, s.x)); s.y = Math.max(120, Math.min(700, s.y));
    if (d < 70) { hurtPlayer(state, s.dmg, s.x, s.y); s.x += (s.x - p.x) * 0.4; }
    if (s.hp <= 0) { s.dead = true; state.shark = null; }
  }
  // Penunggu: muncul tiap malam, mendekat dari tepi gelap.
  if (night && state.threats.filter((t) => t.kind === 'wraith').length < 2 && Math.random() < dt * 0.25) {
    const edge = Math.random() < 0.5 ? 60 : 1220;
    spawnThreat(state, 'wraith', edge, 200 + Math.random() * 380);
    addFloater(state, 640, 120, 'PENUNGGU MENDEKAT...', '#c99aff');
    state.audio.howl();
  }
  for (const t of state.threats) {
    if (t.kind !== 'wraith') continue;
    const dx = p.x - t.x, dy = p.y - t.y, d = Math.hypot(dx, dy) || 1;
    // Api unggun mengusir penunggu; pagar menahan.
    const fire = state.world.fire;
    const fireDist = fire ? Math.hypot(fire.x - t.x, fire.y - t.y) : 9999;
    if (fire && fireDist < 150) {
      t.x -= (dx / d) * t.speed * dt * 1.2; t.y -= (dy / d) * t.speed * dt;
    } else {
      t.x += (dx / d) * t.speed * dt; t.y += (dy / d) * t.speed * dt;
    }
    let blocked = false;
    for (const f of state.world.fences) {
      if (Math.hypot(f.x - t.x, f.y - t.y) < 46) { blocked = true; f.hp -= dt * 6; if (f.hp <= 0) f.broken = true; }
    }
    state.world.fences = state.world.fences.filter((f) => !f.broken);
    if (!blocked && d < 52) { hurtPlayer(state, t.dmg, t.x, t.y); t.x -= (dx / d) * 60; t.y -= (dy / d) * 60; }
    if (t.hp <= 0) t.dead = true;
  }
  state.threats = state.threats.filter((t) => !t.dead);
  if (state.shark && state.shark.dead) state.shark = null;
  // Hujan: peluang badai tiap malam, kurangi visibilitas.
  if (night && !state.rain && Math.random() < dt * 0.06) { state.rain = true; state.rainT = 8 + Math.random() * 8; }
  if (state.rain) {
    state.rainT -= dt;
    if (state.rainT <= 0) state.rain = false;
  }
}
export function threatDirection(state) {
  // Arah ancaman terdekat untuk indikator tepi layar.
  const p = state.player;
  let best = null, bd = 1e9;
  for (const t of state.threats) {
    const d = Math.hypot(t.x - p.x, t.y - p.y);
    if (d < bd) { bd = d; best = t; }
  }
  return best ? { x: best.x - p.x, y: best.y - p.y, dist: bd, kind: best.kind } : null;
}
