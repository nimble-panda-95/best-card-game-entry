// Duel engine for Lantern Duel: pure rules, no DOM. The renderer reads
// state and replays the event list each action returns, so animations
// always match what the rules actually did.

import { makeRng, shuffle, pick } from './rng.js';
import { cardDef, STARTER_DECK, REWARD_POOL } from './cards.js';
import { ENEMIES, chooseIntent } from './enemies.js';

export const PLAYER_MAX_HP = 72;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    deck: STARTER_DECK.slice(),
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    duelIndex: 0,
    duelsWon: 0,
    totalTurns: 0,
    score: 0,
    phase: 'duel', // duel | reward | won | lost
    duel: null,
    rewardChoices: [],
  };
}

function freshCombatant(hp) {
  return {
    hp, maxHp: hp, block: 0, might: 0, ember: 0,
    weak: 0, exposed: 0, reflect: 0,
  };
}

export function startDuel(run) {
  const enemy = ENEMIES[run.duelIndex];
  const duel = {
    enemy,
    foe: freshCombatant(enemy.hp),
    me: { ...freshCombatant(run.maxHp), hp: run.hp },
    drawPile: shuffle(run.rng, run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: ENERGY_PER_TURN,
    turn: 1,
    oil: 0,
    powers: [],
    intent: null,
    lastKinds: [],
    over: false,
    result: null,
  };
  run.duel = duel;
  run.phase = 'duel';
  duel.intent = nextIntent(run, duel);
  const events = [{ type: 'duelStart', enemy: enemy.id }];
  drawCards(run, duel, HAND_SIZE, events);
  return events;
}

function nextIntent(run, duel) {
  return chooseIntent(run.rng, duel.enemy, {
    enemyHp: duel.foe.hp,
    enemyMaxHp: duel.foe.maxHp,
    enemyBlock: duel.foe.block,
    enemyEmber: duel.foe.ember,
    playerBlock: duel.me.block,
    playerHp: duel.me.hp,
    lastKinds: duel.lastKinds,
    turn: duel.turn,
  });
}

function drawCards(run, duel, count, events) {
  for (let i = 0; i < count; i++) {
    if (duel.drawPile.length === 0) {
      if (duel.discardPile.length === 0) return;
      duel.drawPile = shuffle(run.rng, duel.discardPile);
      duel.discardPile = [];
      events.push({ type: 'reshuffle' });
    }
    const card = duel.drawPile.pop();
    duel.hand.push(card);
    events.push({ type: 'draw', card });
  }
}

// Damage pipeline: Might adds per hit, Exposed multiplies, Weak reduces,
// Block absorbs, Reflect answers back.
function dealDamage(duel, from, to, base, hits, events, source) {
  for (let h = 0; h < hits; h++) {
    if (to.hp <= 0) return;
    let amount = base + from.might;
    if (from.weak > 0) amount = Math.floor(amount * 0.75);
    if (to.exposed > 0) amount = Math.floor(amount * 1.5);
    const blocked = Math.min(to.block, amount);
    to.block -= blocked;
    const through = amount - blocked;
    to.hp = Math.max(0, to.hp - through);
    events.push({
      type: 'damage', target: to === duel.foe ? 'foe' : 'me',
      amount: through, blocked, source,
    });
    if (to.reflect > 0 && through > 0 && from.hp > 0) {
      const back = to.reflect;
      to.reflect = 0;
      from.hp = Math.max(0, from.hp - back);
      events.push({
        type: 'damage', target: from === duel.foe ? 'foe' : 'me',
        amount: back, blocked: 0, source: 'reflect',
      });
    }
  }
}

function applyEmberTick(duel, who, events) {
  if (who.ember <= 0 || who.hp <= 0) return;
  const burn = who.ember;
  who.hp = Math.max(0, who.hp - burn);
  who.ember = Math.max(0, who.ember - 1);
  events.push({
    type: 'emberTick', target: who === duel.foe ? 'foe' : 'me', amount: burn,
  });
}

export function canPlay(run, handIndex) {
  const duel = run.duel;
  if (!duel || duel.over || run.phase !== 'duel') return false;
  const id = duel.hand[handIndex];
  if (!id) return false;
  return cardDef(id).cost <= duel.energy;
}

export function playCard(run, handIndex) {
  const duel = run.duel;
  const events = [];
  if (!canPlay(run, handIndex)) return events;
  const id = duel.hand[handIndex];
  const def = cardDef(id);
  duel.hand.splice(handIndex, 1);
  duel.energy -= def.cost;
  events.push({ type: 'play', card: id, family: def.family });
  const fx = def.fx;
  if (fx.damage) {
    let [amount, hits] = fx.damage;
    if (duel.oil > 0 && def.family === 'strike') {
      amount += duel.oil;
      duel.oil = 0;
      duel.foe.ember += 2;
      events.push({ type: 'emberApply', target: 'foe', amount: 2 });
    }
    if (fx.emberBonus && duel.foe.ember > 0) amount += fx.emberBonus;
    dealDamage(duel, duel.me, duel.foe, amount, hits, events, id);
  }
  if (fx.block) {
    duel.me.block += fx.block;
    events.push({ type: 'block', target: 'me', amount: fx.block });
  }
  if (fx.reflect) duel.me.reflect = Math.max(duel.me.reflect, fx.reflect);
  if (fx.ember) {
    duel.foe.ember += fx.ember;
    events.push({ type: 'emberApply', target: 'foe', amount: fx.ember });
  }
  if (fx.flare && duel.foe.ember > 0) {
    const flare = duel.foe.ember * fx.flare;
    duel.foe.hp = Math.max(0, duel.foe.hp - flare);
    events.push({ type: 'flare', target: 'foe', amount: flare });
    duel.foe.ember = 0;
  }
  if (fx.weak) duel.foe.weak = Math.max(duel.foe.weak, fx.weak);
  if (fx.exposed) duel.foe.exposed = Math.max(duel.foe.exposed, fx.exposed);
  if (fx.oil) duel.oil += fx.oil;
  if (fx.might) {
    duel.me.might += fx.might;
    events.push({ type: 'might', target: 'me', amount: fx.might });
  }
  if (fx.heal) {
    const healed = Math.min(duel.me.maxHp - duel.me.hp, fx.heal);
    duel.me.hp += healed;
    events.push({ type: 'heal', target: 'me', amount: healed });
  }
  if (fx.energy) duel.energy += fx.energy;
  if (fx.power) {
    duel.powers.push(fx.power);
    events.push({ type: 'power', power: fx.power });
  }
  if (fx.draw) drawCards(run, duel, fx.draw, events);
  if (def.exhaust) duel.exhaustPile.push(id);
  else duel.discardPile.push(id);
  checkDuelEnd(run, events);
  return events;
}

function foeAct(run, duel, events) {
  const move = duel.intent;
  duel.lastKinds.push(move.kind);
  events.push({ type: 'foeMove', move });
  const foe = duel.foe;
  switch (move.kind) {
    case 'attack':
      dealDamage(duel, foe, duel.me, move.amount, move.hits, events, 'foe');
      break;
    case 'drain': {
      const before = duel.me.hp;
      dealDamage(duel, foe, duel.me, move.amount, 1, events, 'foe');
      const healed = Math.min(foe.maxHp - foe.hp, before - duel.me.hp);
      foe.hp += healed;
      if (healed > 0) events.push({ type: 'heal', target: 'foe', amount: healed });
      break;
    }
    case 'guard':
      foe.block += move.amount;
      events.push({ type: 'block', target: 'foe', amount: move.amount });
      break;
    case 'might':
      foe.might += move.amount;
      events.push({ type: 'might', target: 'foe', amount: move.amount });
      break;
    case 'weak':
      duel.me.weak = Math.max(duel.me.weak, move.amount);
      events.push({ type: 'weakApply', target: 'me', amount: move.amount });
      break;
    case 'ember':
      duel.me.ember += move.amount;
      events.push({ type: 'emberApply', target: 'me', amount: move.amount });
      break;
    case 'heal': {
      const healed = Math.min(foe.maxHp - foe.hp, move.amount);
      foe.hp += healed;
      events.push({ type: 'heal', target: 'foe', amount: healed });
      break;
    }
    default:
      break;
  }
}

export function endTurn(run) {
  const duel = run.duel;
  const events = [];
  if (!duel || duel.over || run.phase !== 'duel') return events;
  events.push({ type: 'endTurn' });
  duel.discardPile.push(...duel.hand);
  duel.hand = [];
  // Foe's turn: Ember burns first, then the telegraphed move lands.
  duel.foe.block = 0;
  applyEmberTick(duel, duel.foe, events);
  if (duel.foe.hp > 0) foeAct(run, duel, events);
  if (duel.foe.weak > 0) duel.foe.weak--;
  if (duel.foe.exposed > 0) duel.foe.exposed--;
  if (checkDuelEnd(run, events)) return events;
  // Player's new turn.
  duel.turn++;
  run.totalTurns++;
  duel.me.block = 0;
  applyEmberTick(duel, duel.me, events);
  if (duel.me.weak > 0) duel.me.weak--;
  if (checkDuelEnd(run, events)) return events;
  duel.energy = ENERGY_PER_TURN;
  for (const power of duel.powers) {
    if (power === 'emberHeart') {
      duel.foe.ember += 2;
      events.push({ type: 'emberApply', target: 'foe', amount: 2 });
    } else if (power === 'stoneLantern') {
      duel.me.block += 4;
      events.push({ type: 'block', target: 'me', amount: 4 });
    }
  }
  const extra = duel.powers.filter((p) => p === 'goldenCarp').length;
  drawCards(run, duel, HAND_SIZE + extra, events);
  duel.intent = nextIntent(run, duel);
  events.push({ type: 'newTurn', turn: duel.turn });
  return events;
}

function checkDuelEnd(run, events) {
  const duel = run.duel;
  if (duel.over) return true;
  if (duel.foe.hp <= 0) {
    duel.over = true;
    duel.result = 'won';
    run.hp = duel.me.hp;
    run.duelsWon++;
    run.score += 100 + duel.me.hp;
    events.push({ type: 'duelWon', enemy: duel.enemy.id });
    if (run.duelIndex >= ENEMIES.length - 1) {
      run.phase = 'won';
      run.score += run.hp * 5;
      events.push({ type: 'runWon', score: run.score });
    } else {
      run.phase = 'reward';
      run.rewardChoices = [];
      const pool = REWARD_POOL.slice();
      while (run.rewardChoices.length < 3 && pool.length > 0) {
        const id = pick(run.rng, pool);
        pool.splice(pool.indexOf(id), 1);
        run.rewardChoices.push(id);
      }
      events.push({ type: 'reward', choices: run.rewardChoices.slice() });
    }
    return true;
  }
  if (duel.me.hp <= 0) {
    duel.over = true;
    duel.result = 'lost';
    run.hp = 0;
    run.phase = 'lost';
    events.push({ type: 'runLost', score: run.score });
    return true;
  }
  return false;
}

// Take a reward card (or null to skip and rest), then move to the next stall.
export function takeReward(run, cardId) {
  if (run.phase !== 'reward') return [];
  if (cardId) run.deck.push(cardId);
  else run.hp = Math.min(run.maxHp, run.hp + 10);
  run.hp = Math.min(run.maxHp, run.hp + 12);
  run.duelIndex++;
  return startDuel(run);
}
