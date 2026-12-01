// config.js — konstanta Pulau Senja: dunia, siklus hari, biaya, resep.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DAY_LEN = 75; // detik per hari penuh
export const WORLD = { cx: 640, cy: 380, rx: 430, ry: 250 }; // pulau pasir (elips)
export const SEA = { colorDay: '#2e7fa8', colorDusk: '#274b73', colorNight: '#0d2036' };
export const SAND = { colorDay: '#e8c97a', colorDusk: '#c99a55', colorNight: '#5d4a33' };
export const PLAYER_SPEED = 210;
export const GATHER_RANGE = 110;
export const HUNGER_RATE = 0.55; // per detik
export const HUNGER_DAMAGE = 2.2; // health/detik saat lapar
export const RECIPES = [
  { id: 'fire', name: 'Api Unggun', cost: { wood: 5 }, key: '1', desc: 'Cahaya + aman dari penunggu' },
  { id: 'fence', name: 'Pagar Kayu', cost: { wood: 3 }, key: '2', desc: 'Halangi penunggu malam' },
  { id: 'spear', name: 'Tombak', cost: { wood: 2, stone: 1 }, key: '3', desc: 'Serang lebih kuat (+8 dmg)' },
  { id: 'eat', name: 'Makan Ikan', cost: { fish: 1 }, key: '4', desc: '+25 lapar, +8 health' },
];
export const PALM_WOOD = 3;
export const FISH_FOOD = 1;
export const ROCK_STONE = 2;
