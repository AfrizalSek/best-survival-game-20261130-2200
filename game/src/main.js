// main.js — loop game Pulau Senja: state, update siang/malam, input, render.
import { VIEW_W, VIEW_H, DAY_LEN } from './config.js';
import { makeRng, hashSeed } from './random.js';
import { createWorld } from './world.js';
import { createPlayer, updatePlayer } from './player.js';
import { gather, attack } from './gather.js';
import { craftByKey } from './craft.js';
import { updateThreats } from './threats.js';
import { createInput, consumePress, consumeClick } from './input.js';
import { drawWorld } from './render.js';
import { drawHUD } from './hud.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

export function createState(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, time: 0, day: 1, dayT: 10, darkness: 0.1,
    health: 100, hunger: 100,
    inv: { wood: 0, stone: 0, fish: 0, spear: 0 },
    selected: 0, player: createPlayer(), world: createWorld(rng),
    threats: [], shark: null, floaters: [], shake: 0,
    rain: false, rainT: 0, started: false, paused: false, over: false,
    craftOpen: false, banner: null, shot: null, audio: createAudio(),
  };
  return state;
}
export function updateDarkness(state) {
  // Siklus: siang (0-0.45) → senja (0.45-0.62) → malam (0.62-0.95) → fajar.
  const ph = state.dayT / DAY_LEN;
  if (ph < 0.45) state.darkness = 0.08;
  else if (ph < 0.62) state.darkness = 0.08 + (ph - 0.45) / 0.17 * 0.5;
  else if (ph < 0.95) state.darkness = 0.58 + (ph - 0.62) / 0.33 * 0.4;
  else state.darkness = 0.98 - (ph - 0.95) / 0.05 * 0.9;
  state.darkness = Math.max(0.05, Math.min(0.98, state.darkness));
}
export function stepGame(state, input, dt) {
  if (state.shot) return; // staging screenshot: momen beku, deterministik
  state.time += dt;
  if (!state.started || state.paused || state.over) return;
  const prevDay = state.day;
  state.dayT += dt;
  if (state.dayT >= DAY_LEN) {
    state.dayT -= DAY_LEN; state.day += 1;
    state.banner = '☀️ HARI ' + state.day + ' — KAMU BERTAHAN';
    setTimeout(() => { state.banner = null; }, 2600);
    state.audio.day();
  }
  updateDarkness(state);
  updatePlayer(state, input, dt);
  updateThreats(state, dt);
  if (state.world.fire) {
    state.world.fire.fuel -= dt * 0.4;
    if (state.world.fire.fuel <= 0) { state.world.fire = null; }
  }
  for (const f of state.floaters) f.life -= dt;
  state.floaters = state.floaters.filter((f) => f.life > 0);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
  const press = consumePress(input);
  if (press === 'KeyE') gather(state);
  else if (press === 'KeyC') state.craftOpen = !state.craftOpen;
  else if (press === 'KeyP') state.paused = !state.paused;
  else if (press === 'KeyM') state.audio.toggleMute();
  else if (press && press.startsWith('Digit')) craftByKey(state, press.slice(5));
  if (consumeClick(input)) attack(state);
  if (prevDay !== state.day) state.banner = '☀️ HARI ' + state.day + ' — KAMU BERTAHAN';
}

export function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = params.get('seed') ? hashSeed(params.get('seed')) : 20261201;
  const state = createState(seed);
  const input = createInput(canvas);
  const shot = params.get('shot');
  if (shot) applyShot(state, shot);
  canvas.addEventListener('mousedown', () => { if (!state.started) state.started = true; });
  window.addEventListener('keydown', (e) => {
    if (!state.started) state.started = true;
    if (e.code === 'KeyR' && state.over) {
      const fresh = createState(seed);
      Object.assign(state, fresh);
      if (shot) applyShot(state, shot);
    }
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepGame(state, input, dt);
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    drawWorld(ctx, state);
    ctx.restore();
    drawHUD(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return state;
}
if (typeof document !== 'undefined') boot();
