// The five stall keepers of the night market, and the brain that picks
// their next move. Every move is telegraphed one turn ahead, so the
// player can read it and counter it; the brain reacts to the board
// (your Block, its own health, Ember stacks) instead of rolling blindly.

import { weightedPick } from './rng.js';

// Move kinds: attack [amount, hits], guard, might, weak (on player),
// ember (on player), heal, drain (attack + heal), enrage (might + attack)
export const ENEMIES = [
  {
    id: 'momo', name: 'Momo, Dumpling Auntie', stall: 'Steamer Stall No. 1',
    hp: 42, hue: '#e8875a', hat: 'bun', prop: 'steamer',
    taunt: 'Nobody leaves my stall hungry — or standing!',
    moves: [
      { kind: 'attack', amount: 7, hits: 1, label: 'Rolling-pin slap' },
      { kind: 'attack', amount: 5, hits: 2, label: 'Double chopsticks' },
      { kind: 'guard', amount: 8, label: 'Steamer lid shield' },
      { kind: 'might', amount: 1, label: 'Extra chilli oil' },
    ],
  },
  {
    id: 'chen', name: 'Old Chen, Tea Master', stall: 'Bitter Leaf Teahouse',
    hp: 56, hue: '#7fae7a', hat: 'cap', prop: 'teapot',
    taunt: 'Patience, child. The tea — and you — will steep.',
    moves: [
      { kind: 'attack', amount: 9, hits: 1, label: 'Scalding pour' },
      { kind: 'weak', amount: 2, label: 'Bitter brew' },
      { kind: 'guard', amount: 10, label: 'Porcelain poise' },
      { kind: 'heal', amount: 6, label: 'Restorative sip' },
    ],
  },
  {
    id: 'kites', name: 'The Kite Sisters', stall: 'Twin Kite Corner',
    hp: 64, hue: '#6a9fd8', hat: 'twins', prop: 'kite',
    taunt: 'Catch us if you can — the wind is ours tonight!',
    moves: [
      { kind: 'attack', amount: 4, hits: 3, label: 'Kite-string flurry' },
      { kind: 'attack', amount: 11, hits: 1, label: 'Diving kite' },
      { kind: 'might', amount: 2, label: 'Catch the updraft' },
      { kind: 'guard', amount: 9, label: 'Paper screen' },
    ],
  },
  {
    id: 'gou', name: 'Master Gou, Iron Wok', stall: 'Wok Fire Kitchen',
    hp: 80, hue: '#b0563a', hat: 'band', prop: 'wok',
    taunt: 'My wok has seasoned a thousand challengers.',
    moves: [
      { kind: 'attack', amount: 14, hits: 1, label: 'Wok slam' },
      { kind: 'attack', amount: 8, hits: 2, label: 'Spatula combo' },
      { kind: 'guard', amount: 13, label: 'Iron wok wall' },
      { kind: 'might', amount: 2, label: 'Stoke the furnace' },
      { kind: 'ember', amount: 3, label: 'Splash of hot oil' },
    ],
  },
  {
    id: 'king', name: 'The Lantern King', stall: 'The Grand Lantern Gate',
    hp: 104, hue: '#d9a441', hat: 'crown', prop: 'lantern',
    taunt: 'Every lantern in this market burns at my word.',
    moves: [
      { kind: 'attack', amount: 13, hits: 1, label: 'Sceptre of light' },
      { kind: 'attack', amount: 5, hits: 3, label: 'Lantern barrage' },
      { kind: 'ember', amount: 4, label: 'Rain of sparks' },
      { kind: 'guard', amount: 14, label: 'Curtain of lanterns' },
      { kind: 'drain', amount: 9, label: 'Steal your glow' },
      { kind: 'might', amount: 2, label: 'The market bows' },
    ],
  },
];

// Choose the foe's next telegraphed move from the state of the duel.
// state: { enemyHp, enemyMaxHp, enemyBlock, enemyEmber, playerBlock,
//          playerHp, lastKinds: [..], turn, enraged }
export function chooseIntent(rng, enemy, state) {
  const hpFrac = state.enemyHp / state.enemyMaxHp;
  const entries = enemy.moves.map((move) => {
    let weight = 10;
    if (move.kind === 'attack' || move.kind === 'drain') {
      // Hitting a tall Block wall is wasteful; prefer other lines.
      if (state.playerBlock >= 12) weight *= 0.35;
      else if (state.playerBlock >= 6) weight *= 0.7;
      // Finish the player when they are low.
      if (state.playerHp <= 14) weight *= 1.8;
    }
    if (move.kind === 'guard') {
      weight *= hpFrac < 0.45 ? 1.9 : 0.75;
      if (state.enemyBlock >= 10) weight *= 0.3;
    }
    if (move.kind === 'heal') weight *= hpFrac < 0.5 ? 2.4 : 0.15;
    if (move.kind === 'might') weight *= state.turn <= 3 ? 1.5 : 0.8;
    if (move.kind === 'weak' || move.kind === 'ember') {
      weight *= state.turn <= 4 ? 1.4 : 0.9;
    }
    // Do not repeat the same kind three turns running.
    const last = state.lastKinds;
    if (last.length >= 2 && last[last.length - 1] === move.kind
        && last[last.length - 2] === move.kind) {
      weight *= 0.05;
    } else if (last.length >= 1 && last[last.length - 1] === move.kind) {
      weight *= 0.55;
    }
    return [move, weight];
  });
  const move = weightedPick(rng, entries);
  return { ...move };
}

// Short human-readable summary shown in the intent bubble.
export function intentText(move, might) {
  switch (move.kind) {
    case 'attack': {
      const per = move.amount + might;
      return move.hits > 1 ? `Attacks ${per} × ${move.hits}` : `Attacks for ${per}`;
    }
    case 'drain': return `Attacks for ${move.amount + might}, heals`;
    case 'guard': return `Gains ${move.amount} Block`;
    case 'might': return `Gains ${move.amount} Might`;
    case 'weak': return 'Makes you Weak';
    case 'ember': return `Applies ${move.amount} Ember to you`;
    case 'heal': return `Heals ${move.amount}`;
    default: return move.label;
  }
}

export function intentIcon(move) {
  switch (move.kind) {
    case 'attack': case 'drain': return 'blade';
    case 'guard': return 'shield';
    case 'might': return 'arrow';
    case 'weak': return 'swirl';
    case 'ember': return 'flame';
    case 'heal': return 'heart';
    default: return 'swirl';
  }
}
