// world.js — bangun pulau tropis: palem, batu, titik pancing, semak, api, pagar.
import { WORLD } from './config.js';
import { range } from './random.js';

export function createWorld(rng) {
  const palms = [];
  const rocks = [];
  const fishSpots = [];
  const bushes = [];
  for (let i = 0; i < 9; i++) {
    const a = rng() * Math.PI * 2, r = 0.55 + rng() * 0.38;
    palms.push({ x: WORLD.cx + Math.cos(a) * WORLD.rx * r, y: WORLD.cy + Math.sin(a) * WORLD.ry * r, hp: 3, sway: rng() * 6.28 });
  }
  for (let i = 0; i < 6; i++) {
    const a = rng() * Math.PI * 2, r = 0.35 + rng() * 0.5;
    rocks.push({ x: WORLD.cx + Math.cos(a) * WORLD.rx * r, y: WORLD.cy + Math.sin(a) * WORLD.ry * r, hp: 3 });
  }
  for (let i = 0; i < 4; i++) {
    const a = rng() * Math.PI * 2;
    fishSpots.push({ x: WORLD.cx + Math.cos(a) * (WORLD.rx + 55), y: WORLD.cy + Math.sin(a) * (WORLD.ry + 40), bob: rng() * 6.28 });
  }
  for (let i = 0; i < 7; i++) {
    const a = rng() * Math.PI * 2, r = 0.3 + rng() * 0.55;
    bushes.push({ x: WORLD.cx + Math.cos(a) * WORLD.rx * r, y: WORLD.cy + Math.sin(a) * WORLD.ry * r, hp: 2 });
  }
  return { palms, rocks, fishSpots, bushes, fire: null, fences: [], firewood: 0 };
}

export function onIsland(x, y) {
  const dx = (x - WORLD.cx) / WORLD.rx, dy = (y - WORLD.cy) / WORLD.ry;
  return dx * dx + dy * dy <= 1;
}
export function inSea(x, y) { return !onIsland(x, y); }
export function nearest(list, x, y, maxDist) {
  let best = null, bd = maxDist;
  for (const it of list) {
    const d = Math.hypot(it.x - x, it.y - y);
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}
export function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || '#fff', life: 1.4, max: 1.4 });
}
