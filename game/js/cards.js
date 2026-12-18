// Card definitions for Lantern Duel. Four families, told apart by colour
// and shape: Strike (crimson blade), Guard (teal shield), Trick (violet
// swirl) and Lantern (gold lantern). Effects are data; engine.js runs them.

export const FAMILIES = {
  strike: { label: 'Strike', colour: '#c93b2e', deep: '#7e1f16', shape: 'blade' },
  guard: { label: 'Guard', colour: '#1f7a8c', deep: '#0f4653', shape: 'shield' },
  trick: { label: 'Trick', colour: '#7b4fa6', deep: '#462a66', shape: 'swirl' },
  lantern: { label: 'Lantern', colour: '#d99a26', deep: '#8a5c10', shape: 'lantern' },
};

// fx keys understood by the engine:
//   damage [amount, hits], block, ember (burning stacks on the foe),
//   draw, energy, heal, might (permanent +damage), weak (foe deals less),
//   exposed (foe takes more), oil (next Strike hits harder + embers),
//   stoke (ember now + trigger), reflect, power (lasting lantern effect)
export const CARDS = {
  emberJab: {
    name: 'Ember Jab', cost: 1, family: 'strike', motif: 'fist',
    text: 'Deal 6 damage.', fx: { damage: [6, 1] },
  },
  bambooGuard: {
    name: 'Bamboo Guard', cost: 1, family: 'guard', motif: 'bamboo',
    text: 'Gain 5 Block.', fx: { block: 5 },
  },
  kindling: {
    name: 'Kindling', cost: 1, family: 'trick', motif: 'twigs',
    text: 'Apply 3 Ember. Ember burns at the start of the foe\u2019s turn.',
    fx: { ember: 3 },
  },
  paperCrane: {
    name: 'Paper Crane', cost: 0, family: 'trick', motif: 'crane',
    text: 'Draw 2 cards.', fx: { draw: 2 },
  },
  oilFlask: {
    name: 'Oil Flask', cost: 1, family: 'trick', motif: 'flask',
    text: 'Your next Strike deals +6 damage and applies 2 Ember.',
    fx: { oil: 6 },
  },
  fanGust: {
    name: 'Fan Gust', cost: 2, family: 'strike', motif: 'fan',
    text: 'Deal 9 damage. Draw 1 card.', fx: { damage: [9, 1], draw: 1 },
  },
  twinSparks: {
    name: 'Twin Sparks', cost: 1, family: 'strike', motif: 'sparks',
    text: 'Deal 4 damage twice.', fx: { damage: [4, 2] },
  },
  dragonBreath: {
    name: 'Dragon Breath', cost: 2, family: 'strike', motif: 'dragon',
    text: 'Deal 14 damage. Apply 2 Ember.', fx: { damage: [14, 1], ember: 2 },
  },
  heavyMallet: {
    name: 'Heavy Mallet', cost: 3, family: 'strike', motif: 'mallet',
    text: 'Deal 22 damage.', fx: { damage: [22, 1] },
  },
  skewer: {
    name: 'Hot Skewer', cost: 1, family: 'strike', motif: 'skewer',
    text: 'Deal 7 damage. If the foe is Embered, deal 6 more.',
    fx: { damage: [7, 1], emberBonus: 6 },
  },
  firecrackers: {
    name: 'Firecracker String', cost: 2, family: 'strike', motif: 'crackers',
    text: 'Deal 3 damage three times.', fx: { damage: [3, 3] },
  },
  kettleGuard: {
    name: 'Iron Kettle Guard', cost: 2, family: 'guard', motif: 'kettle',
    text: 'Gain 11 Block.', fx: { block: 11 },
  },
  mirrorFan: {
    name: 'Mirror Fan', cost: 1, family: 'guard', motif: 'mirror',
    text: 'Gain 6 Block. Reflect the next hit for 6.',
    fx: { block: 6, reflect: 6 },
  },
  paperWall: {
    name: 'Paper Screen Wall', cost: 2, family: 'guard', motif: 'screen',
    text: 'Gain 8 Block. Draw 1 card.', fx: { block: 8, draw: 1 },
  },
  stoke: {
    name: 'Stoke the Coals', cost: 0, family: 'trick', motif: 'coals',
    text: 'Apply 3 Ember. Draw 1 card.', fx: { ember: 3, draw: 1 },
  },
  conflagration: {
    name: 'Conflagration', cost: 2, family: 'trick', motif: 'blaze',
    text: 'Ember on the foe flares now for double its stacks.',
    fx: { flare: 2 },
  },
  smokeBomb: {
    name: 'Smoke Bomb', cost: 1, family: 'trick', motif: 'smoke',
    text: 'The foe is Weak for 2 turns (deals 25% less).',
    fx: { weak: 2 },
  },
  exposedMark: {
    name: 'Chalk Mark', cost: 1, family: 'trick', motif: 'chalk',
    text: 'The foe is Exposed for 2 turns (takes 50% more).',
    fx: { exposed: 2 },
  },
  secondWind: {
    name: 'Second Wind', cost: 0, family: 'trick', motif: 'wind',
    text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2 }, exhaust: true,
  },
  quickHands: {
    name: 'Quick Hands', cost: 0, family: 'trick', motif: 'hands',
    text: 'Draw 1 card. Gain 1 Energy. Exhaust.',
    fx: { draw: 1, energy: 1 }, exhaust: true,
  },
  focusedFlame: {
    name: 'Focused Flame', cost: 1, family: 'trick', motif: 'flame',
    text: 'Gain 2 Might. Your hits deal +2 damage.',
    fx: { might: 2 },
  },
  lanternWard: {
    name: 'Lantern Ward', cost: 1, family: 'lantern', motif: 'ward',
    text: 'Gain 7 Block. Heal 2.', fx: { block: 7, heal: 2 },
  },
  festivalLights: {
    name: 'Festival Lights', cost: 2, family: 'lantern', motif: 'festival',
    text: 'Heal 6. Draw 2 cards.', fx: { heal: 6, draw: 2 },
  },
  teaCeremony: {
    name: 'Tea Ceremony', cost: 1, family: 'lantern', motif: 'tea',
    text: 'Heal 4. Draw 1 card.', fx: { heal: 4, draw: 1 },
  },
  emberHeart: {
    name: 'Ember Heart Lantern', cost: 2, family: 'lantern', motif: 'heart',
    text: 'Lantern: at the start of your turn, apply 2 Ember.',
    fx: { power: 'emberHeart' },
  },
  stoneLantern: {
    name: 'Stone Lantern', cost: 2, family: 'lantern', motif: 'stone',
    text: 'Lantern: at the start of your turn, gain 4 Block.',
    fx: { power: 'stoneLantern' },
  },
  goldenCarp: {
    name: 'Golden Carp Lantern', cost: 2, family: 'lantern', motif: 'carp',
    text: 'Lantern: at the start of your turn, draw 1 extra card.',
    fx: { power: 'goldenCarp' },
  },
};

export const STARTER_DECK = [
  'emberJab', 'emberJab', 'emberJab', 'emberJab', 'emberJab',
  'bambooGuard', 'bambooGuard', 'bambooGuard', 'bambooGuard',
  'kindling', 'kindling', 'paperCrane', 'oilFlask', 'fanGust',
];

// Cards offered as rewards between duels (stronger, build-defining).
export const REWARD_POOL = [
  'twinSparks', 'dragonBreath', 'heavyMallet', 'skewer', 'firecrackers',
  'kettleGuard', 'mirrorFan', 'paperWall', 'stoke', 'conflagration',
  'smokeBomb', 'exposedMark', 'secondWind', 'quickHands', 'focusedFlame',
  'lanternWard', 'festivalLights', 'teaCeremony',
  'emberHeart', 'stoneLantern', 'goldenCarp',
];

export function cardDef(id) {
  const def = CARDS[id];
  if (!def) throw new Error(`unknown card ${id}`);
  return def;
}
