// gather.js — kumpul resource: tebang palem, pancing, pecah batu, petik semak.
import { GATHER_RANGE, PALM_WOOD, FISH_FOOD, ROCK_STONE } from './config.js';
import { nearest, addFloater } from './world.js';

export function nearestGatherable(state) {
  const p = state.player;
  const palm = nearest(state.world.palms, p.x, p.y, GATHER_RANGE);
  if (palm) return { kind: 'palm', it: palm };
  const rock = nearest(state.world.rocks, p.x, p.y, GATHER_RANGE);
  if (rock) return { kind: 'rock', it: rock };
  const bush = nearest(state.world.bushes, p.x, p.y, GATHER_RANGE);
  if (bush) return { kind: 'bush', it: bush };
  const spot = nearest(state.world.fishSpots, p.x, p.y, GATHER_RANGE + 30);
  if (spot) return { kind: 'fish', it: spot };
  return null;
}
export function gather(state) {
  const p = state.player;
  if (p.swing > 0) return;
  p.swing = 0.35;
  const target = nearestGatherable(state);
  if (!target) { state.audio.swing(); return; }
  const it = target.it;
  it.hp -= 1;
  state.audio.chop();
  if (it.hp > 0) {
    addFloater(state, it.x, it.y - 40, target.kind === 'fish' ? '...' : 'TOK!', '#ffe9a8');
    return;
  }
  if (target.kind === 'palm') {
    state.inv.wood += PALM_WOOD;
    addFloater(state, it.x, it.y - 50, '+' + PALM_WOOD + ' Kayu', '#ffd23f');
    state.world.palms.splice(state.world.palms.indexOf(it), 1);
  } else if (target.kind === 'rock') {
    state.inv.stone += ROCK_STONE;
    addFloater(state, it.x, it.y - 40, '+' + ROCK_STONE + ' Batu', '#cfd6dd');
    state.world.rocks.splice(state.world.rocks.indexOf(it), 1);
  } else if (target.kind === 'bush') {
    state.inv.fish += 1;
    addFloater(state, it.x, it.y - 40, '+1 Buah', '#7dff8a');
    state.world.bushes.splice(state.world.bushes.indexOf(it), 1);
  } else {
    state.inv.fish += FISH_FOOD + 1;
    addFloater(state, it.x, it.y - 40, '+' + (FISH_FOOD + 1) + ' Ikan', '#7dd7ff');
    it.hp = 3;
  }
  state.audio.pickup();
}
export function attack(state) {
  // Klik dekat ancaman = serang dengan tombak/tangan.
  const p = state.player;
  if (p.swing > 0) return;
  p.swing = 0.35;
  const dmg = p.hasSpear ? 14 : 6;
  let hit = false;
  for (const t of state.threats) {
    if (Math.hypot(t.x - p.x, t.y - p.y) < 120) {
      t.hp -= dmg; hit = true;
      addFloater(state, t.x, t.y - 40, '-' + dmg, '#ffd23f');
      if (t.hp <= 0) { t.dead = true; addFloater(state, t.x, t.y - 60, 'TERUSIR!', '#7dff8a'); state.audio.kill(); }
    }
  }
  if (!hit) gather(state);
  else state.audio.hit();
}
