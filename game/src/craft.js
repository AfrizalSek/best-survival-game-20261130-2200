// craft.js — resep craft: api unggun, pagar, tombak, makan.
import { RECIPES } from './config.js';
import { addFloater } from './world.js';

export function canCraft(state, recipe) {
  for (const k of Object.keys(recipe.cost)) {
    if ((state.inv[k] || 0) < recipe.cost[k]) return false;
  }
  return true;
}
export function doCraft(state, id) {
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe || !canCraft(state, recipe)) return false;
  for (const k of Object.keys(recipe.cost)) state.inv[k] -= recipe.cost[k];
  const p = state.player;
  if (id === 'fire') {
    state.world.fire = { x: p.x + 70 * p.dir, y: p.y + 30, lit: true, fuel: 100 };
    addFloater(state, p.x, p.y - 70, 'API MENYALA!', '#ff9a3c');
  } else if (id === 'fence') {
    state.world.fences.push({ x: p.x + 80 * p.dir, y: p.y, hp: 30 });
    addFloater(state, p.x, p.y - 70, 'PAGAR DIBANGUN', '#ffd23f');
  } else if (id === 'spear') {
    p.hasSpear = true; state.inv.spear = 1;
    addFloater(state, p.x, p.y - 70, 'TOMBAK SIAP!', '#ffd23f');
  } else if (id === 'eat') {
    state.hunger = Math.min(100, state.hunger + 25);
    state.health = Math.min(100, state.health + 8);
    addFloater(state, p.x, p.y - 70, '+25 Lapar  +8 HP', '#7dff8a');
  }
  state.audio.craft();
  return true;
}
export function craftByKey(state, key) {
  const recipe = RECIPES.find((r) => r.key === key);
  if (!recipe) return;
  if (recipe.id === 'eat') {
    if (state.inv.fish < 1) { addFloater(state, state.player.x, state.player.y - 70, 'Tak ada ikan!', '#ff5a4e'); return; }
    state.inv.fish -= 1;
    state.hunger = Math.min(100, state.hunger + 25);
    state.health = Math.min(100, state.health + 8);
    addFloater(state, state.player.x, state.player.y - 70, '+25 Lapar  +8 HP', '#7dff8a');
    state.audio.eat();
    return;
  }
  doCraft(state, recipe.id);
}
