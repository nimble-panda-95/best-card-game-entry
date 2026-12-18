// Rendering: builds the night-market scene and every screen as DOM.
// The engine owns the truth; this file only draws it.

import { FAMILIES, cardDef } from './cards.js';
import { ENEMIES, intentText, intentIcon } from './enemies.js';
import { icon, motif, lantern, lanternDefs, keeper, duelist, cardBack } from './art.js';

const LANTERN_COLOURS = ['#c93b2e', '#d99a26', '#1f7a8c', '#c95d8a', '#7b4fa6', '#e07b39'];
const LANTERN_GLYPHS = ['灯', '市', '夜', '梦', '福', '乐', '春', '喜'];

export function buildScene(scene) {
  let stars = '';
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 90; i++) {
    const size = 1.6 + rand() * 2.4;
    stars += `<span class="star" style="left:${rand() * 1280}px;top:${rand() * 330}px;`
      + `width:${size}px;height:${size}px;opacity:${0.35 + rand() * 0.6}"></span>`;
  }
  let lights = '';
  for (let i = 0; i < 11; i++) {
    const x = 26 + i * 118;
    const sag = Math.sin((i / 10) * Math.PI) * 34;
    const colour = LANTERN_COLOURS[i % LANTERN_COLOURS.length];
    const glyph = LANTERN_GLYPHS[i % LANTERN_GLYPHS.length];
    lights += `<span style="position:absolute;left:${x}px;top:${-6 + sag}px;`
      + `animation-delay:${(i % 5) * 0.7}s">${lantern(colour, 46, glyph)}</span>`;
  }
  scene.innerHTML = `${lanternDefs()}
    <div class="sky"></div><div class="stars">${stars}</div><div class="moon"></div>
    <div class="roofs"></div>
    <div class="awning left"></div><div class="awning right"></div>
    <div class="table"></div>
    <div class="string-lights">${lights}</div>`;
}

export function cardHtml(id, opts = {}) {
  const def = cardDef(id);
  const fam = FAMILIES[def.family];
  const classes = ['card', opts.static ? 'static' : '',
    opts.playable === true ? 'playable' : '',
    opts.playable === false ? 'unplayable' : ''].join(' ');
  const style = `--colour:${fam.colour};--deep:${fam.deep};`
    + (opts.style || '');
  const key = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<div class="${classes}" data-card="${id}" style="${style}" role="button"
      aria-label="${def.name}, cost ${def.cost}">
    <span class="cost">${def.cost}</span>
    <div class="family-band">${icon(fam.shape, 17)} ${fam.label}</div>
    <div class="card-name">${def.name}</div>
    <div class="art-window">${motif(def.motif, '#fff3dd')}</div>
    <div class="card-text">${def.text}</div>
    ${key}
  </div>`;
}

function chipsHtml(who, powers = []) {
  const chips = [];
  if (who.block > 0) chips.push(`<span class="chip block">${icon('shield', 16)} ${who.block} Block</span>`);
  if (who.ember > 0) chips.push(`<span class="chip ember">${icon('flame', 16)} ${who.ember} Ember</span>`);
  if (who.might > 0) chips.push(`<span class="chip might">${icon('arrow', 16)} ${who.might} Might</span>`);
  if (who.weak > 0) chips.push(`<span class="chip weak">${icon('swirl', 16)} Weak ${who.weak}</span>`);
  if (who.exposed > 0) chips.push(`<span class="chip exposed">${icon('blade', 16)} Exposed ${who.exposed}</span>`);
  if (who.reflect > 0) chips.push(`<span class="chip reflect">${icon('shield', 16)} Reflect ${who.reflect}</span>`);
  const powerNames = {
    emberHeart: 'Ember Heart', stoneLantern: 'Stone Lantern', goldenCarp: 'Golden Carp',
  };
  for (const p of powers) {
    chips.push(`<span class="chip power">${icon('lantern', 16)} ${powerNames[p] || p}</span>`);
  }
  return `<div class="chips">${chips.join('')}</div>`;
}

function hpHtml(who, side) {
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  return `<div class="hp-row">
    <div class="hp-bar"><div class="hp-fill ${side}" style="width:${pct}%"></div></div>
    <span class="hp-num">${who.hp} / ${who.maxHp}</span>
  </div>`;
}

function topBarHtml(run, muted) {
  const pips = ENEMIES.map((e, i) => {
    const cls = i < run.duelsWon ? 'done' : (i === run.duelIndex ? 'now' : '');
    const mark = i < run.duelsWon ? '✓' : String(i + 1);
    return `<span class="pip ${cls}" title="${e.name}">${mark}</span>`;
  }).join('');
  return `<div class="top-bar">
    <div class="run-pips">${pips}</div>
    <div class="top-title">Lantern Duel — Stall ${run.duelIndex + 1} of ${ENEMIES.length}</div>
    <div class="top-right">
      <span class="score-chip">Score ${run.score}</span>
      <button class="icon-btn" id="mute-btn" title="Sound (M)">${muted ? '✕' : '♪'}</button>
      <button class="icon-btn" id="help-btn" title="How to play (H)">?</button>
    </div>
  </div>`;
}

function handHtml(run) {
  const duel = run.duel;
  const n = duel.hand.length;
  const spread = Math.min(118, 640 / Math.max(1, n));
  const startX = 410 - ((n - 1) * spread) / 2 - 84;
  return duel.hand.map((id, i) => {
    const def = cardDef(id);
    const rot = (i - (n - 1) / 2) * 4.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    const style = `left:${startX + i * spread}px;bottom:${-lift}px;`
      + `transform:rotate(${rot}deg);z-index:${10 + i};`;
    return cardHtml(id, {
      playable: def.cost <= duel.energy && !duel.over,
      style, keyHint: String(i + 1),
    }).replace('class="card', `class="card hand-card" data-index="${i}" data-x="`);
  }).join('');
}

export function duelHtml(run, muted) {
  const duel = run.duel;
  const foe = duel.enemy;
  const move = duel.intent;
  const backs = [0, 1, 2, 3, 4].map((i) => {
    const rot = (i - 2) * 9;
    return `<div class="back" style="left:${52 + i * 44}px;top:${Math.abs(i - 2) * 7}px;`
      + `transform:rotate(${rot}deg)">${cardBack()}</div>`;
  }).join('');
  const intentNum = move.kind === 'attack' || move.kind === 'drain'
    ? `<span class="intent-num">${move.amount + duel.foe.might}${move.hits > 1 ? `×${move.hits}` : ''}</span>`
    : '';
  const orbs = [0, 1, 2].map((i) =>
    `<span class="orb ${i < duel.energy ? '' : 'spent'}"></span>`).join('');
  return `${topBarHtml(run, muted)}
  <div class="foe-hand">${backs}<div class="hand-label">${foe.name.split(',')[0]}&rsquo;s hand</div></div>
  <div class="intent">
    <div class="intent-head">Next move</div>
    <div class="intent-main">${icon(intentIcon(move), 38, '#96251b')}${intentNum}</div>
    <div class="intent-label">${move.label}</div>
    <div class="intent-sub">${intentText(move, duel.foe.might)}</div>
  </div>
  <div class="fighter foe" id="fighter-foe">
    ${keeper(foe)}
    <div class="name-plate">
      <div class="who">${foe.name}</div>
      <div class="stall">${foe.stall}</div>
      ${hpHtml(duel.foe, 'foe')}
    </div>
    ${chipsHtml(duel.foe)}
  </div>
  <div class="fighter me" id="fighter-me">
    ${duelist()}
    <div class="name-plate">
      <div class="who">You — Lantern Duelist</div>
      ${hpHtml(duel.me, 'me')}
    </div>
    ${chipsHtml(duel.me, duel.powers)}
  </div>
  <div class="turn-chip">Turn ${duel.turn}</div>
  <div class="energy">${orbs}<span class="energy-num">${duel.energy} Energy</span></div>
  <div class="hand" id="hand">${handHtml(run)}</div>
  <div class="controls">
    <button class="end-turn" id="end-turn">End Turn ⏎</button>
    <div class="piles">
      <div class="pile"><div class="pile-art">${cardBack()}</div>
        <div class="pile-num">${duel.drawPile.length}</div><div class="pile-lab">Draw</div></div>
      <div class="pile discard"><div class="pile-art">${cardBack()}</div>
        <div class="pile-num">${duel.discardPile.length}</div><div class="pile-lab">Discard</div></div>
    </div>
  </div>`;
}

export function titleHtml(seed) {
  const keepers = ENEMIES.map((e) => keeper(e)).join('');
  return `<div class="centre-screen">
    <div class="game-title">Lantern Duel</div>
    <div class="game-subtitle">Night Market Cards</div>
    <p class="title-blurb">Five stall keepers guard the grand lantern gate.
      Read their next move, chain Ember combos, and light your way through
      the market — one duel, one card at a time.</p>
    <div class="title-keepers">${keepers}</div>
    <div class="title-actions">
      <button class="big-btn" id="play-btn">▶ &nbsp;Start the Run</button>
      <button class="ghost-btn" id="how-btn">How to Play</button>
    </div>
    <div class="seed-note">Market seed ${seed} · add ?seed=N to the address for a different market</div>
  </div>`;
}

export function rewardHtml(run) {
  const cards = run.rewardChoices.map((id) =>
    cardHtml(id, { static: true }).replace('class="card', 'class="card reward-card" data-x="'),
  ).join('');
  return `<div class="centre-screen">
    <div class="reward-title">Stall ${run.duelIndex + 1} Won!</div>
    <p class="reward-sub">The keeper bows and offers a card from their stall.
      Your health is ${run.hp} / ${run.maxHp}. Choose one to add to your deck.</p>
    <div class="reward-row">${cards}</div>
    <div class="title-actions">
      <button class="ghost-btn" id="skip-reward">Skip — rest &amp; heal instead</button>
    </div>
  </div>`;
}

export function endHtml(run) {
  const won = run.phase === 'won';
  const title = won ? '🏮 Lantern Champion!' : 'The Lanterns Dim…';
  const blurb = won
    ? 'The Lantern King bows, and every lantern in the market flares in your honour.'
    : `You fell at stall ${run.duelIndex + 1}, against ${ENEMIES[run.duelIndex].name}. The market will remember your glow.`;
  return `<div class="centre-screen">
    <div class="game-title end-title">${title}</div>
    <p class="title-blurb">${blurb}</p>
    <div class="end-stats">
      <div class="stat-box"><div class="num">${run.score}</div><div class="lab">Score</div></div>
      <div class="stat-box"><div class="num">${run.duelsWon} / ${ENEMIES.length}</div><div class="lab">Duels won</div></div>
      <div class="stat-box"><div class="num">${run.totalTurns}</div><div class="lab">Turns</div></div>
      <div class="stat-box"><div class="num">${run.deck.length}</div><div class="lab">Deck size</div></div>
    </div>
    <div class="title-actions">
      <button class="big-btn" id="again-btn">↻ &nbsp;Duel Again</button>
    </div>
  </div>`;
}

export function helpHtml() {
  return `<div class="overlay" id="help-overlay"><div class="help-panel">
    <h2>How to Play</h2>
    <p>Challenge the five stall keepers of the night market. Win each duel
      by reducing the keeper to 0 health before they do the same to you.
      Your health carries between duels; win one and you may add a new
      card to your deck.</p>
    <ul>
      <li>Each turn you draw 5 cards and gain <b>3 Energy</b>. Click a card
        (or press <b>1–9</b>) to play it. Press <b>Enter</b> or the green
        button to end your turn.</li>
      <li>The keeper&rsquo;s <b>next move</b> is always shown in the parchment
        bubble — read it and counter: Block a big hit, Weak a flurry,
        race a keeper who is guarding or healing.</li>
      <li><span class="fam" style="color:#c93b2e">Strike</span> cards deal
        damage. <span class="fam" style="color:#1f7a8c">Guard</span> cards
        give Block, which absorbs damage for one turn.
        <span class="fam" style="color:#7b4fa6">Trick</span> cards bend the
        rules. <span class="fam" style="color:#b97e14">Lantern</span> cards
        heal and grant lasting powers.</li>
      <li><b>Ember</b> burns its bearer at the start of their turn, then
        fades by 1. Stack it with Kindling and Oil Flask, then flare it
        with Conflagration. <b>Might</b> adds damage to every hit;
        <b>Weak</b> and <b>Exposed</b> swing damage by a quarter and a half.</li>
      <li>Keys: <b>1–9</b> play a card, <b>Enter</b> end turn,
        <b>H</b> help, <b>M</b> mute.</li>
    </ul>
    <div class="close-row"><button class="big-btn" id="help-close">Back to the Market</button></div>
  </div></div>`;
}
