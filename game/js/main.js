// Lantern Duel: screen flow, input and animation sequencing.
// Rules live in engine.js; this file plays them out on the table.

import {
  createRun, startDuel, playCard, endTurn, takeReward, canPlay,
} from './engine.js';
import { cardDef } from './cards.js';
import {
  buildScene, duelHtml, titleHtml, rewardHtml, endHtml, helpHtml, cardHtml,
} from './render.js';
import { sfx, setMuted, isMuted } from './sound.js';

const stage = document.getElementById('stage');
const screen = document.getElementById('screen');
const fx = document.getElementById('fx-layer');
const banner = document.getElementById('banner');

const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000;
let run = null;
let busy = false;
let helpOpen = false;

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();
buildScene(document.getElementById('scene'));

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function showBanner(text) {
  banner.textContent = text;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
}

function floatNum(x, y, text, colour, size = 40) {
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = colour;
  el.style.fontSize = `${size}px`;
  fx.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function burst(x, y, colour = '#ffb347') {
  const el = document.createElement('div');
  el.className = 'burst';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.background = `radial-gradient(circle, #fff6d8 0%, ${colour}bb 38%, transparent 68%)`;
  fx.appendChild(el);
  for (let i = 0; i < 10; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 60 + Math.random() * 70;
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.setProperty('--fly',
      `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 26}px)`);
    fx.appendChild(spark);
    setTimeout(() => spark.remove(), 760);
  }
  setTimeout(() => el.remove(), 540);
}

const SPOTS = { foe: [1015, 215], me: [168, 452], centre: [640, 330] };

function markHit(target) {
  const el = document.getElementById(target === 'foe' ? 'fighter-foe' : 'fighter-me');
  if (!el) return;
  el.classList.remove('hit');
  void el.offsetWidth;
  el.classList.add('hit');
}

// Replay engine events as floats, bursts and sounds, a beat apart.
async function playEvents(events) {
  for (const ev of events) {
    const [x, y] = SPOTS[ev.target] || SPOTS.centre;
    switch (ev.type) {
      case 'damage':
        if (ev.amount > 0) {
          floatNum(x, y - 40, `-${ev.amount}`, ev.target === 'foe' ? '#ffd166' : '#ff8a7a',
            ev.amount >= 14 ? 58 : 42);
          burst(x, y, ev.target === 'foe' ? '#ffb347' : '#e05a4a');
          markHit(ev.target);
          sfx.hit(ev.amount >= 14);
          if (ev.amount >= 16) {
            stage.classList.remove('shake');
            void stage.offsetWidth;
            stage.classList.add('shake');
          }
        } else if (ev.blocked > 0) {
          floatNum(x, y - 40, 'Blocked', '#9fd8e8', 30);
          sfx.block();
        }
        await wait(300);
        break;
      case 'emberTick':
        floatNum(x, y - 40, `🔥 -${ev.amount}`, '#ffab5e', 38);
        burst(x, y, '#e07b39');
        markHit(ev.target);
        sfx.ember();
        await wait(340);
        break;
      case 'flare':
        floatNum(x, y - 56, `FLARE -${ev.amount}`, '#ffb347', 54);
        burst(x, y, '#ff8a3c');
        markHit(ev.target);
        sfx.ember();
        await wait(420);
        break;
      case 'block':
        floatNum(x, y - 30, `+${ev.amount} Block`, '#9fd8e8', 30);
        sfx.block();
        await wait(200);
        break;
      case 'heal':
        if (ev.amount > 0) {
          floatNum(x, y - 40, `+${ev.amount} HP`, '#8fe3a8', 36);
          sfx.heal();
          await wait(260);
        }
        break;
      case 'emberApply':
        floatNum(x, y - 30, `+${ev.amount} Ember`, '#ffab5e', 30);
        sfx.ember();
        await wait(200);
        break;
      case 'might':
        floatNum(x, y - 30, `+${ev.amount} Might`, '#ffd166', 30);
        sfx.buff();
        await wait(200);
        break;
      case 'weakApply':
        floatNum(x, y - 30, 'Weak!', '#c9b8f0', 32);
        sfx.buff();
        await wait(220);
        break;
      case 'power':
        floatNum(SPOTS.me[0], SPOTS.me[1] - 90, 'Lantern lit!', '#ffd166', 34);
        burst(SPOTS.me[0], SPOTS.me[1] - 60, '#d99a26');
        sfx.reward();
        await wait(300);
        break;
      case 'foeMove':
        showBanner(ev.move.label);
        await wait(520);
        break;
      case 'duelWon':
        showBanner('Duel Won!');
        sfx.win();
        burst(640, 300);
        burst(420, 240, '#c95d8a');
        burst(860, 240, '#1f7a8c');
        await wait(1100);
        break;
      case 'runWon':
        sfx.win();
        break;
      case 'runLost':
        sfx.lose();
        break;
      default:
        break;
    }
    render();
  }
}

function render() {
  if (!run) {
    screen.innerHTML = titleHtml(seed);
    document.getElementById('play-btn').addEventListener('click', startRun);
    document.getElementById('how-btn').addEventListener('click', toggleHelp);
    return;
  }
  if (run.phase === 'duel') {
    screen.innerHTML = duelHtml(run, isMuted());
    wireDuel();
  } else if (run.phase === 'reward') {
    screen.innerHTML = rewardHtml(run);
    wireReward();
  } else {
    screen.innerHTML = endHtml(run);
    document.getElementById('again-btn').addEventListener('click', () => {
      seed = Math.floor(Math.random() * 900000) + 1000;
      startRun();
    });
  }
  if (helpOpen) {
    screen.insertAdjacentHTML('beforeend', helpHtml());
    document.getElementById('help-close').addEventListener('click', toggleHelp);
    document.getElementById('help-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'help-overlay') toggleHelp();
    });
  }
}

function toggleHelp() {
  helpOpen = !helpOpen;
  render();
}

function wireDuel() {
  document.querySelectorAll('.hand-card').forEach((el) => {
    el.addEventListener('click', () => tryPlay(Number(el.dataset.index), el));
  });
  const endBtn = document.getElementById('end-turn');
  endBtn.disabled = busy;
  endBtn.addEventListener('click', tryEndTurn);
  document.getElementById('mute-btn').addEventListener('click', () => {
    setMuted(!isMuted());
    render();
  });
  document.getElementById('help-btn').addEventListener('click', toggleHelp);
}

function wireReward() {
  document.querySelectorAll('.reward-card').forEach((el) => {
    el.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      sfx.reward();
      const events = takeReward(run, el.dataset.card);
      render();
      showBanner(run.duel.enemy.name);
      await playEvents(events.filter((e) => e.type === 'draw').slice(0, 0));
      busy = false;
      render();
    });
  });
  document.getElementById('skip-reward').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    sfx.heal();
    takeReward(run, null);
    render();
    showBanner(run.duel.enemy.name);
    await wait(500);
    busy = false;
    render();
  });
}

async function tryPlay(index, el) {
  if (busy || !run || run.phase !== 'duel') return;
  if (!canPlay(run, index)) {
    sfx.denied();
    if (el) {
      el.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' },
         { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }],
        { duration: 240 },
      );
    }
    return;
  }
  busy = true;
  const id = run.duel.hand[index];
  // Fly a copy of the card to the middle of the table.
  if (el) {
    const stageRect = stage.getBoundingClientRect();
    const scale = stageRect.width / 1280;
    const rect = el.getBoundingClientRect();
    const fly = document.createElement('div');
    fly.innerHTML = cardHtml(id, { static: true });
    fly.className = 'flying-card';
    fly.style.left = `${(rect.left - stageRect.left) / scale}px`;
    fly.style.top = `${(rect.top - stageRect.top) / scale}px`;
    fx.appendChild(fly);
    sfx.play();
    requestAnimationFrame(() => {
      fly.style.left = '556px';
      fly.style.top = '212px';
      fly.style.transform = 'rotate(-3deg) scale(1.12)';
      fly.style.opacity = '0';
    });
    setTimeout(() => fly.remove(), 700);
    await wait(300);
  }
  const events = playCard(run, index);
  render();
  await playEvents(events);
  busy = false;
  render();
}

async function tryEndTurn() {
  if (busy || !run || run.phase !== 'duel') return;
  busy = true;
  render();
  const events = endTurn(run);
  await playEvents(events);
  if (run.phase === 'duel') {
    sfx.turn();
    showBanner(`Turn ${run.duel.turn}`);
    await wait(420);
  }
  busy = false;
  render();
}

async function startRun() {
  run = createRun(seed);
  const events = startDuel(run);
  render();
  showBanner(run.duel.enemy.name);
  sfx.turn();
  await playEvents(events.filter((e) => e.type !== 'draw'));
  render();
}

addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') { toggleHelp(); return; }
  if (e.key === 'm' || e.key === 'M') { setMuted(!isMuted()); render(); return; }
  if (helpOpen) return;
  if (!run) {
    if (e.key === 'Enter' || e.key === ' ') startRun();
    return;
  }
  if (run.phase === 'duel') {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryEndTurn(); }
    const n = Number(e.key);
    if (n >= 1 && n <= 9) {
      const el = document.querySelector(`.hand-card[data-index="${n - 1}"]`);
      tryPlay(n - 1, el);
    }
  }
});

// Test hooks: let automated checks drive the real game state.
window.LanternDuel = {
  get run() { return run; },
  get busy() { return busy; },
  start: startRun,
  play: (i) => tryPlay(i, document.querySelector(`.hand-card[data-index="${i}"]`)),
  endTurn: tryEndTurn,
  cardDef,
};

render();
