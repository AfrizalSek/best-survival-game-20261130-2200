// player.js — nelayan: gerak, lapar, makan, kena serang, mati.
import { PLAYER_SPEED, HUNGER_RATE, HUNGER_DAMAGE } from './config.js';
import { addFloater } from './world.js';

export function createPlayer() {
  return { x: 640, y: 470, vx: 0, vy: 0, dir: 1, walk: 0, swing: 0, hurt: 0, hasSpear: false };
}
export function updatePlayer(state, input, dt) {
  const p = state.player;
  let mx = 0, my = 0;
  if (input.left) mx -= 1;
  if (input.right) mx += 1;
  if (input.up) my -= 1;
  if (input.down) my += 1;
  const len = Math.hypot(mx, my) || 1;
  p.vx = (mx / len) * PLAYER_SPEED; p.vy = (my / len) * PLAYER_SPEED;
  if (mx !== 0 || my !== 0) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.x = Math.max(60, Math.min(1220, p.x)); p.y = Math.max(150, Math.min(680, p.y));
    p.dir = mx !== 0 ? Math.sign(mx) : p.dir;
    p.walk += dt * 10;
  }
  if (p.swing > 0) p.swing -= dt;
  if (p.hurt > 0) p.hurt -= dt;
  state.hunger = Math.max(0, state.hunger - HUNGER_RATE * dt);
  if (state.hunger <= 0) {
    state.health -= HUNGER_DAMAGE * dt;
    if (Math.random() < dt * 0.5) addFloater(state, p.x, p.y - 60, 'LAPAR!', '#ff5a4e');
  }
  if (state.health <= 0) { state.health = 0; state.over = true; }
}
export function hurtPlayer(state, dmg, fromX, fromY) {
  if (state.over || state.player.hurt > 0) return;
  state.health = Math.max(0, state.health - dmg);
  state.player.hurt = 0.6;
  state.shake = 10;
  addFloater(state, state.player.x, state.player.y - 70, '-' + dmg, '#ff5a4e');
  state.audio.hit();
  if (state.health <= 0) state.over = true;
}
export function eatFish(state) {
  if (state.inv.fish < 1) return false;
  state.inv.fish -= 1;
  state.hunger = Math.min(100, state.hunger + 25);
  state.health = Math.min(100, state.health + 8);
  addFloater(state, state.player.x, state.player.y - 70, '+25 Lapar  +8 HP', '#7dff8a');
  state.audio.eat();
  return true;
}
