// shots.js — staging deterministik untuk 4 screenshot (?shot=cover|gather|build|threat).
import { spawnThreat } from './threats.js';
import { addFloater } from './world.js';

export function applyShot(state, shot) {
  state.started = true;
  state.paused = false;
  const p = state.player;
  if (shot === 'cover') {
    // MALAM, api menyala, nelayan besar di tengah, ancaman dari tepi, HUD penuh.
    state.time = 214;
    state.day = 3; state.dayT = 62; state.darkness = 0.92;
    state.health = 78; state.hunger = 54;
    state.inv = { wood: 8, stone: 4, fish: 5, spear: 1 };
    p.hasSpear = true; p.x = 640; p.y = 480;
    state.world.fire = { x: 560, y: 540, lit: true, fuel: 100 };
    state.world.fences.push({ x: 820, y: 520, hp: 30 });
    spawnThreat(state, 'wraith', 150, 300);
    spawnThreat(state, 'wraith', 1130, 260);
    state.shark = spawnThreat(state, 'shark', 1080, 120);
    addFloater(state, 700, 380, '+1 Kayu', '#ffd23f');
    addFloater(state, 560, 420, '+10 Makanan', '#7dff8a');
    state.banner = null;
  } else if (shot === 'gather') {
    // SIANG, menebang palem, angka resource naik.
    state.time = 38;
    state.day = 1; state.dayT = 20; state.darkness = 0.08;
    state.health = 96; state.hunger = 82;
    state.inv = { wood: 4, stone: 1, fish: 2, spear: 0 };
    const palm = state.world.palms[0];
    p.x = palm.x - 60; p.y = palm.y + 30; p.swing = 0.3;
    addFloater(state, palm.x, palm.y - 60, '+1 Kayu', '#ffd23f');
    addFloater(state, palm.x + 40, palm.y - 90, '+1 Kayu', '#ffd23f');
    state.world.fire = null;
  } else if (shot === 'build') {
    // Craft api unggun + pagar, menu craft terbuka (kiri), pemain di kanan.
    state.time = 96;
    state.day = 1; state.dayT = 45; state.darkness = 0.35;
    state.health = 88; state.hunger = 70;
    state.inv = { wood: 9, stone: 3, fish: 3, spear: 0 };
    p.x = 880; p.y = 500; p.dir = -1;
    state.world.fire = { x: 780, y: 560, lit: true, fuel: 100 };
    state.world.fences.push({ x: 660, y: 560, hp: 30 });
    state.world.fences.push({ x: 1020, y: 560, hp: 30 });
    state.craftOpen = true;
    addFloater(state, 780, 480, 'API MENYALA!', '#ff9a3c');
  } else if (shot === 'threat') {
    // MALAM BADAI: penunggu + hiu dekat, damage number, banner Hari 3.
    state.time = 233;
    state.day = 3; state.dayT = 66; state.darkness = 0.95;
    state.health = 42; state.hunger = 30;
    state.inv = { wood: 2, stone: 1, fish: 1, spear: 1 };
    p.hasSpear = true; p.x = 640; p.y = 470; p.hurt = 0.4;
    state.rain = true; state.rainT = 60;
    state.world.fire = { x: 540, y: 540, lit: true, fuel: 60 };
    spawnThreat(state, 'wraith', 760, 420);
    spawnThreat(state, 'wraith', 520, 380);
    state.shark = spawnThreat(state, 'shark', 950, 150);
    addFloater(state, p.x, p.y - 80, '-12', '#ff5a4e');
    addFloater(state, 760, 340, '-14', '#ffd23f');
    state.banner = '🏝 HARI 3 BERTAHAN';
  }
  state.shot = shot;
}
