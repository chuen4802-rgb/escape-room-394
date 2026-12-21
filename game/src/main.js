import { renderRoom } from './room.js';
import { sfx } from './audio.js';

// ---- puzzle constants (every answer is discoverable inside the room) ----
const CODE = '7392';                 // gilt book spines: VII · III · IX · II
const CLOCK_TARGET = { h: 9, m: 40 }; // the drawer's note: "twenty to ten"
const SYMBOL_ORDER = ['☾', '♪', '⚙', '★']; // woven into the rug, left to right
const SYMBOL_POOL = ['☾', '♪', '⚙', '★', '♦', '♣'];

const ITEMS = {
  key:  { ico: '🗝️', name: 'Brass key', desc: 'Heavy, warm from the drawer. It fits the clock case — and Lock I of the vault door.' },
  note: { ico: '✉️', name: "Clockmaker's note", desc: '“When the ninth bell would have rung, set her hands to twenty to ten, and she will give up what she keeps.”' },
  gear: { ico: '⚙️', name: 'Brass gear', desc: 'A perfect clockwork gear. The vault door has an empty socket exactly this shape.' },
};

const HINTS = [
  'Start with the bookshelf. Four spines are edged in gold — read their titles in order.',
  'The gilt books are VII Seas, III Bells, IX Gears, II Moons. Roman numerals make a 4-digit code for the desk drawer.',
  'The drawer holds a brass key and a note. The key opens the grandfather clock; the note tells you what time to set.',
  'Set the clock hands to twenty to ten — 9:40 — and its compartment will open.',
  'Fit the gear into the door (Lock II), then turn the symbol dials to match the rug, left to right.',
  'Moon, bell-note, gear, star. And do not forget Lock I: the brass key still fits the door.',
];

let st;
function freshState() {
  return {
    started: false, won: false, startAt: 0, elapsed: 0, hints: 0,
    inventory: [], drawerOpen: false, clockOpen: false,
    locks: [false, false, false], gearIn: false, doorOpen: false,
    symbols: ['♦', '♣', '♦', '♣'],
    clockH: 12, clockM: 0, clues: [], keypad: '',
  };
}
st = freshState();

const $ = (id) => document.getElementById(id);
const roomEl = $('room'), tipEl = $('tooltip'), toastEl = $('toast');
const panelWrap = $('panel-wrap'), panelEl = $('panel');
let toastTimer = 0;

function has(item) { return st.inventory.includes(item); }
function viewState() {
  return {
    ...st, hasKey: has('key'), hasGear: has('gear'),
    clockHourAngle: (st.clockH % 12) * 30 + st.clockM * 0.5,
    clockMinAngle: st.clockM * 6,
  };
}
function fmt(sec) {
  sec = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function render() {
  roomEl.innerHTML = renderRoom(viewState());
  bindHotspots();
  const open = st.locks.filter(Boolean).length;
  $('lockstat').textContent = `${open === 3 ? '🔓' : '🔒'} ${open} / 3 locks`;
  $('hintstat').textContent = `✦ ${st.hints} hint${st.hints === 1 ? '' : 's'}`;
  const inv = $('inventory');
  inv.innerHTML = st.inventory.length
    ? st.inventory.map(id => `<button class="inv-item" data-item="${id}"><span class="ico">${ITEMS[id].ico}</span>${ITEMS[id].name}</button>`).join('')
    : '<span class="inv-empty">empty — search the room</span>';
  inv.querySelectorAll('[data-item]').forEach(b => b.onclick = () => {
    sfx.click();
    openPanel(`<h2>${ITEMS[b.dataset.item].ico} ${ITEMS[b.dataset.item].name}</h2><p>${ITEMS[b.dataset.item].desc}</p>${closeBtn()}`);
  });
  $('objective').textContent = st.won
    ? 'You escaped the vault. The ninth bell rings for you.'
    : `Objective: open all three locks on the vault door. (${open}/3 open)`;
}

function toast(msg, ms = 4200) {
  toastEl.innerHTML = msg; toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, ms);
}
function addClue(text) {
  if (!st.clues.includes(text)) st.clues.push(text);
}
function give(item) {
  if (!has(item)) { st.inventory.push(item); sfx.pickup(); }
}

// ---------- panels ----------
function closeBtn(label = 'Step back') {
  return `<div style="text-align:center;margin-top:16px"><button class="bigbtn" data-close>${label}</button></div>`;
}
function openPanel(html) {
  panelEl.innerHTML = `<button class="panel-close" data-close aria-label="Close">✕</button>` + html;
  panelWrap.hidden = false;
  panelEl.querySelectorAll('[data-close]').forEach(b => b.onclick = closePanel);
}
function closePanel() { panelWrap.hidden = true; sfx.click(); }
panelWrap.addEventListener('click', (e) => { if (e.target === panelWrap) closePanel(); });

const BOOKS = [
  { n: 'VII', t: 'Seven Seas', c: '#7a2e2e', h: 148, gilt: true },
  { n: '·', t: 'On Dust', c: '#54423a', h: 128 },
  { n: 'III', t: 'Three Bells', c: '#2e4a7a', h: 156, gilt: true },
  { n: '·', t: 'Slow Gears', c: '#2e6b4f', h: 134 },
  { n: 'IX', t: 'Nine Gears', c: '#6b4a8a', h: 162, gilt: true },
  { n: '·', t: 'Mending Time', c: '#31556b', h: 126 },
  { n: 'II', t: 'Two Moons', c: '#8a5f1d', h: 144, gilt: true },
  { n: '·', t: 'A Quiet Room', c: '#7a4a2e', h: 132 },
];

function panelBooks() {
  addClue('Bookshelf: four gilt spines stand out in order — VII Seas, III Bells, IX Gears, II Moons.');
  sfx.page();
  openPanel(`<h2>📚 The Bookshelf</h2>
    <p class="sub">Most spines are faded cloth. Four are edged in bright gold, as if handled often —
    a clue hidden in plain sight. Read them left to right.</p>
    <div class="books">${BOOKS.map(b =>
      `<div class="book${b.gilt ? ' gilt' : ''}" style="height:${b.h}px;background:linear-gradient(${b.c},#00000055),${b.c}"><b>${b.n}</b><span>${b.t}</span><b>${b.gilt ? '✦' : '·'}</b></div>`).join('')}
    </div>
    <p style="text-align:center;margin-top:12px">VII &nbsp;·&nbsp; III &nbsp;·&nbsp; IX &nbsp;·&nbsp; II
    <span style="color:var(--dim)">— Roman numerals, four of them. Somewhere in this room is a four-digit lock.</span></p>
    ${closeBtn()}`);
}

function panelDesk() {
  if (st.drawerOpen) {
    openPanel(`<h2>🗄️ The Desk Drawer</h2><p class="sub">Open, and empty now — you took the brass key and the note.
      Lamplight, loose papers, a cold cup of tea. The clockmaker left in a hurry.</p>${closeBtn()}`);
    return;
  }
  const draw = (msg = '', cls = '') => {
    openPanel(`<h2>🗄️ The Desk Drawer</h2>
      <p class="sub">A brass keypad guards the drawer. Four digits. The room itself must know them.</p>
      <div class="keypad-wrap">
        <div>
          <div class="keypad-display" id="kp-display">${(st.keypad + '····').slice(0, 4)}</div>
          <p class="feedback ${cls}" id="kp-fb">${msg}</p>
        </div>
        <div class="keypad" id="kp">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, '←', 0, '⏎'].map(k => `<button data-k="${k}">${k}</button>`).join('')}
        </div>
      </div>${closeBtn()}`);
    panelEl.querySelectorAll('#kp button').forEach(b => b.onclick = () => pressKey(b.dataset.k, draw));
  };
  const pressKey = (k, redraw) => {
    if (k === '←') { st.keypad = st.keypad.slice(0, -1); sfx.key(); redraw(); return; }
    if (k === '⏎') { submitCode(redraw); return; }
    if (st.keypad.length < 4) { st.keypad += k; sfx.key(); }
    if (st.keypad.length === 4) { redraw(); setTimeout(() => submitCode(redraw), 260); }
    else redraw();
  };
  const submitCode = (redraw) => {
    if (st.keypad === CODE) {
      st.drawerOpen = true; st.keypad = '';
      give('key'); give('note');
      addClue("Note: “Set her hands to twenty to ten, and she will give up what she keeps.”");
      sfx.unlock(); render();
      openPanel(`<h2>🔓 The Drawer Slides Open</h2>
        <p>Inside, on green felt: a <strong>🗝️ brass key</strong> and a folded note.</p>
        <div class="note-paper">“When the ninth bell would have rung, set her hands to
        <strong>twenty to ten</strong>, and she will give up what she keeps.<br>— E. Vane, clockmaker”</div>
        <p style="color:var(--dim)">Both are in your inventory. The key looks made for the grandfather clock — and for Lock I of the door.</p>
        ${closeBtn('Take both')}`);
    } else if (st.keypad.length === 4) {
      sfx.denied();
      const bad = st.keypad; st.keypad = '';
      redraw(`✕ ${bad} — the keypad buzzes, unimpressed.`, 'bad');
      panelEl.classList.remove('shake'); void panelEl.offsetWidth; panelEl.classList.add('shake');
    } else {
      redraw('Four digits, then ⏎.', 'bad');
    }
  };
  draw();
}

function panelClock() {
  if (!has('key') && !st.clockOpen) {
    sfx.denied();
    openPanel(`<h2>🕰️ The Grandfather Clock</h2>
      <p class="sub">Its pendulum keeps perfect, patient time. The case below is locked with a small brass keyhole —
      whatever the clock keeps, it keeps behind that door.</p>
      <p style="text-align:center;font-size:44px">🔒</p>${closeBtn()}`);
    return;
  }
  const draw = (msg = '', cls = '') => {
    const nums = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    openPanel(`<h2>🕰️ The Grandfather Clock</h2>
      <p class="sub">${st.clockOpen
        ? 'The compartment below the pendulum stands open, its secret given up.'
        : 'The brass key turns with a soft click. Now the hands are yours to set — the note said <em>twenty to ten</em>.'}</p>
      <div class="clock-face">
        ${nums.map((n, i) => {
          const a = i * Math.PI / 6;
          return `<span class="num" style="left:${50 + Math.sin(a) * 40}%;top:${50 - Math.cos(a) * 40}%">${n}</span>`;
        }).join('')}
        <div class="hand hour" style="transform:rotate(${(st.clockH % 12) * 30 + st.clockM * 0.5}deg)"></div>
        <div class="hand min" style="transform:rotate(${st.clockM * 6}deg)"></div>
        <div class="pin"></div>
      </div>
      <div class="dial-controls">
        <button data-d="h-1">Hour −</button><button data-d="h1">Hour +</button>
        <span class="time-read">${st.clockH}:${String(st.clockM).padStart(2, '0')}</span>
        <button data-d="m-5">Min −5</button><button data-d="m5">Min +5</button>
        ${st.clockOpen ? '' : '<button class="bigbtn" data-d="try">🔔 Strike the hour</button>'}
      </div>
      <p class="feedback ${cls}">${msg}</p>${closeBtn()}`);
    panelEl.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      const d = b.dataset.d;
      if (d === 'try') return strikeClock(draw);
      if (d === 'h1') st.clockH = st.clockH % 12 + 1;
      if (d === 'h-1') st.clockH = (st.clockH + 10) % 12 + 1;
      if (d === 'm5') st.clockM = (st.clockM + 5) % 60;
      if (d === 'm-5') st.clockM = (st.clockM + 55) % 60;
      sfx.tick(); render(); draw();
    });
  };
  const strikeClock = (redraw) => {
    if (st.clockH === CLOCK_TARGET.h && st.clockM === CLOCK_TARGET.m) {
      st.clockOpen = true; give('gear');
      addClue('Clock at 9:40: the compartment opened and gave up a brass gear.');
      sfx.bell(3); setTimeout(() => sfx.unlock(), 500); render();
      openPanel(`<h2>🔔 The Ninth Bell</h2>
        <p>At twenty to ten the clock sighs, chimes three deep notes — and a hidden compartment
        below the pendulum clicks open. Inside rests a perfect <strong>⚙️ brass gear</strong>.</p>
        <p style="color:var(--dim)">It is in your inventory. The vault door has an empty socket exactly this shape.</p>
        ${closeBtn('Take the gear')}`);
    } else {
      sfx.denied();
      redraw(`The clock ticks on, unmoved. ${st.clockH}:${String(st.clockM).padStart(2, '0')} is not the hour it waits for.`, 'bad');
      panelEl.classList.remove('shake'); void panelEl.offsetWidth; panelEl.classList.add('shake');
    }
  };
  draw();
}

function panelDoor() {
  const draw = (msg = '', cls = '') => {
    const card = (i, ico, name, text) =>
      `<div class="lock-card${st.locks[i] ? ' open' : ''}"><span class="ico">${st.locks[i] ? '🔓' : ico}</span>
       <h3>${name}</h3><p>${st.locks[i] ? 'Open.' : text}</p></div>`;
    openPanel(`<h2>🚪 The Vault Door</h2>
      <p class="sub">Oak, iron, and three locks. Dawn light leaks beneath it — freedom is one room away.</p>
      <div class="locks">
        ${card(0, '🗝️', 'I · THE KEY', has('key') ? 'Your brass key fits this keyhole.' : 'A plain keyhole, waiting for a brass key.')}
        ${card(1, '⚙️', 'II · THE GEAR', st.gearIn ? 'The gear turns, slow and sure.' : has('gear') ? 'An empty socket, gear-shaped.' : 'An empty socket, gear-shaped. The gear is somewhere in this room.')}
        ${card(2, '☾', 'III · THE SYMBOLS', st.gearIn ? 'Four dials. Click to turn each one.' : 'Four dials — but they will not turn until the mechanism has its gear.')}
      </div>
      ${st.gearIn && !st.locks[2] ? `<div class="symbols">${st.symbols.map((g, i) =>
        `<button data-sym="${i}" title="Turn dial ${i + 1}">${g}</button>`).join('')}</div>
        <p style="text-align:center;color:var(--dim);font-size:14px">The rug remembers the order.</p>` : ''}
      <p class="feedback ${cls}">${msg}</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        ${!st.locks[0] && has('key') ? '<button class="bigbtn" data-act="key">🗝️ Turn the brass key</button>' : ''}
        ${!st.gearIn && has('gear') ? '<button class="bigbtn" data-act="gear">⚙️ Fit the gear</button>' : ''}
        ${st.locks.every(Boolean) ? '<button class="bigbtn" data-act="open">🌅 Open the door</button>' : ''}
        <button class="ghostbtn" data-close>Step back</button>
      </div>`);
    panelEl.querySelectorAll('[data-close]').forEach(b => b.onclick = closePanel);
    panelEl.querySelectorAll('[data-sym]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.sym);
      const next = SYMBOL_POOL[(SYMBOL_POOL.indexOf(st.symbols[i]) + 1) % SYMBOL_POOL.length];
      st.symbols[i] = next; sfx.tick(); render();
      if (st.symbols.join() === SYMBOL_ORDER.join()) {
        st.locks[2] = true; sfx.unlock(); render();
        draw('☾ ♪ ⚙ ★ — the third lock springs open with a musical clunk!', 'good');
        checkAllLocks();
      } else draw();
    });
    panelEl.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      if (b.dataset.act === 'key') {
        st.locks[0] = true; sfx.unlock(); render();
        draw('Lock I turns smooth as silk. One down.', 'good'); checkAllLocks();
      }
      if (b.dataset.act === 'gear') {
        st.gearIn = true; st.locks[1] = true;
        st.inventory = st.inventory.filter(i => i !== 'gear');
        sfx.gear(); render();
        draw('The gear seats with a deep clunk — Lock II opens, and the symbol dials wake up.', 'good');
        checkAllLocks();
      }
      if (b.dataset.act === 'open') win();
    });
  };
  draw();
}

function checkAllLocks() {
  if (st.locks.every(Boolean)) {
    toast('🔓 All three locks are open. The door is yours — open it!');
    sfx.bell(2);
  }
}

function panelRug() {
  addClue('Rug, woven left to right: ☾ moon · ♪ bell-note · ⚙ gear · ★ star.');
  sfx.page();
  openPanel(`<h2>🧶 The Woven Rug</h2>
    <p class="sub">Hand-knotted, older than the house. Four symbols march across it in gold thread,
    left to right, too deliberate to be decoration.</p>
    <div style="display:flex;gap:16px;justify-content:center;font-size:56px;color:var(--gold2);padding:14px 0">
      <span>☾</span><span>♪</span><span>⚙</span><span>★</span></div>
    <p style="text-align:center">Moon · bell-note · gear · star.<br>
    <span style="color:var(--dim)">Four symbols — like the four dials on the vault door.</span></p>${closeBtn()}`);
}

function panelPainting() {
  addClue('Painting “The Ninth Bell”: a tower clock at dusk, its lamp lit. The clockmaker signed it E. Vane.');
  openPanel(`<h2>🖼️ “The Ninth Bell”</h2>
    <p class="sub">A bell tower over rooftops at dusk, one window lit gold. The painted clock's hands
    rest near ten. In the corner, a signature: <em>E. Vane</em> — the clockmaker who sealed this vault.</p>
    <p>Somewhere above the rooftops, a ninth bell that never rang. The painting is beautiful,
    and — you suspect — a reminder rather than a riddle.</p>${closeBtn()}`);
}

function panelWindow() {
  openPanel(`<h2>🌙 The Moonlit Window</h2>
    <p class="sub">Iron bars, old glass, a fat moon. Rooftops below, dawn somewhere beyond them.
    No way out here — the door, with its three locks, is the only honest exit.</p>
    <p style="text-align:center;font-size:40px">☾ &nbsp;✦&nbsp; ★</p>${closeBtn()}`);
}

function panelCat() {
  sfx.click();
  openPanel(`<h2>🐈‍⬛ The Cat Statue</h2>
    <p class="sub">Black stone, gold eyes, an expression of profound judgement. You scratch its chin.
    Nothing happens, but you feel marginally more capable.</p>${closeBtn('Thank the cat')}`);
}

function panelNotebook() {
  sfx.page();
  openPanel(`<h2>📓 Notebook</h2><p class="sub">Everything the room has told you so far.</p>
    <ul class="clue-list">${st.clues.length
      ? st.clues.map(c => `<li>${c}</li>`).join('')
      : '<li class="none">Nothing yet. Click the bookshelf, the desk, the clock, the rug…</li>'}</ul>
    ${closeBtn()}`);
}

function panelHelp() {
  openPanel(`<h2>? How to Play</h2>
    <p>You are locked in the clockmaker's vault. One room, one door, <strong>three locks</strong>:
    a key, a gear, and four symbol dials. Every answer is hidden in plain sight in this room.</p>
    <p>🖱️ <strong>Click</strong> anything that glows — bookshelf, desk, clock, rug, painting, door.
    Found items collect in your inventory; click one to inspect it.</p>
    <p>⌨️ <kbd>Esc</kbd> close panel · <kbd>N</kbd> notebook · <kbd>H</kbd> hint ·
    <kbd>M</kbd> mute · <kbd>R</kbd> restart. Hints are free to ask, but they lower your final grade.</p>
    ${closeBtn('Back to the vault')}`);
}

function giveHint() {
  const idx = Math.min(st.hints, HINTS.length - 1);
  // skip hints for steps already done
  let i = idx;
  const done = [st.drawerOpen, st.drawerOpen, has('gear') || st.gearIn, has('gear') || st.gearIn, st.locks[2], st.locks.every(Boolean)];
  while (i < HINTS.length - 1 && done[i]) i++;
  st.hints++; sfx.click(); render();
  openPanel(`<h2>💡 A Hint</h2><p style="font-size:17px;line-height:1.65">${HINTS[i]}</p>
    <p style="color:var(--dim)">Hints used: ${st.hints}. The vault does not judge. The grade might.</p>${closeBtn()}`);
}

// ---------- flow ----------
const HOTSPOTS = {
  window: ['Moonlit window', panelWindow],
  books: ['Bookshelf — gilt spines', panelBooks],
  painting: ['Painting: The Ninth Bell', panelPainting],
  clock: ['Grandfather clock', panelClock],
  desk: ['Desk — keypad drawer', panelDesk],
  rug: ['Woven rug', panelRug],
  cat: ['Cat statue', panelCat],
  door: ['Vault door — three locks', panelDoor],
};

function bindHotspots() {
  roomEl.querySelectorAll('.hotspot').forEach(el => {
    const [label, fn] = HOTSPOTS[el.dataset.hot];
    el.addEventListener('mouseenter', (e) => showTip(label, e));
    el.addEventListener('mousemove', (e) => moveTip(e));
    el.addEventListener('mouseleave', () => { tipEl.hidden = true; });
    el.addEventListener('click', () => { if (st.started && !st.won) { tipEl.hidden = true; fn(); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && st.started) fn(); });
  });
}
function showTip(label, e) { tipEl.textContent = label; tipEl.hidden = false; moveTip(e); }
function moveTip(e) {
  const r = $('stage').getBoundingClientRect();
  tipEl.style.left = `${e.clientX - r.left}px`;
  tipEl.style.top = `${e.clientY - r.top}px`;
}

function startGame() {
  $('title-screen').hidden = true;
  st.started = true; st.startAt = performance.now();
  sfx.bell(1);
  toast('🔒 The door clicks shut behind you. Three locks. One room. Everything you need is in plain sight.', 5200);
  render();
}
function restart() {
  st = freshState();
  $('win-screen').hidden = true; panelWrap.hidden = true;
  showTitle(); render();
}
function showTitle() {
  const t = $('title-screen');
  t.innerHTML = `<h1>THE NINTH BELL</h1><h2>· CLOCKMAKER'S VAULT ·</h2>
    <p>Clockmaker E. Vane sealed her vault at twenty to ten and vanished. You are inside it:
    one moonlit room, a door with <strong>three locks</strong> — key, gear, and symbols —
    and every clue hidden in plain sight. Escape before the ninth bell would have rung.</p>
    <button class="bigbtn" id="btn-start" style="font-size:20px;padding:14px 38px">🗝️ Enter the vault</button>
    <p class="keys-hint">Mouse to explore · <kbd>N</kbd> notebook · <kbd>H</kbd> hint · <kbd>M</kbd> mute · <kbd>R</kbd> restart</p>`;
  t.hidden = false;
  $('btn-start').onclick = startGame;
}

function win() {
  st.won = true; st.doorOpen = true;
  st.elapsed = (performance.now() - st.startAt) / 1000;
  panelWrap.hidden = true;
  sfx.win(); render();
  const score = Math.max(0, 1000 - Math.floor(st.elapsed) - st.hints * 90);
  const grade = score >= 820 ? 'S' : score >= 640 ? 'A' : score >= 420 ? 'B' : 'C';
  const w = $('win-screen');
  w.innerHTML = `<h1>YOU ESCAPED</h1><div class="grade">${grade}</div>
    <p>The ninth bell rings at last — for you. Dawn over the rooftops, the vault behind you,<br>
    and E. Vane's secret kept exactly as long as it needed to be.<br>
    <strong>Time ${fmt(st.elapsed)}</strong> · ${st.hints} hint${st.hints === 1 ? '' : 's'} · score ${score}</p>
    <button class="bigbtn" id="btn-again" style="font-size:18px;padding:13px 34px">↺ Play again</button>`;
  w.hidden = false;
  $('btn-again').onclick = restart;
}

// HUD buttons + keys
$('btn-note').onclick = () => st.started && panelNotebook();
$('btn-hint').onclick = () => st.started && !st.won && giveHint();
$('btn-help').onclick = panelHelp;
$('btn-restart').onclick = restart;
$('btn-sound').onclick = () => { $('btn-sound').textContent = sfx.toggle() ? '🔇 Muted' : '🔊 Sound'; };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePanel();
  else if (e.key === 'h' || e.key === 'H') { if (st.started && !st.won) giveHint(); }
  else if (e.key === 'n' || e.key === 'N') { if (st.started) panelNotebook(); }
  else if (e.key === 'm' || e.key === 'M') $('btn-sound').click();
  else if (e.key === 'r' || e.key === 'R') restart();
  else if (/^[0-9]$/.test(e.key) && !panelWrap.hidden && panelEl.querySelector('#kp')) {
    const b = panelEl.querySelector(`#kp button[data-k="${e.key}"]`); if (b) b.click();
  }
});
setInterval(() => {
  if (st.started && !st.won) st.elapsed = (performance.now() - st.startAt) / 1000;
  $('timer').textContent = `⏱ ${fmt(st.elapsed)}`;
}, 250);

// ---------- deterministic screenshot poses (real game states) ----------
function applyShot(name) {
  if (name === 'cover') { showTitle(); render(); return; }
  st.started = true; st.startAt = performance.now() - 754000;
  if (name === 'play') {
    st.drawerOpen = true; st.clockOpen = true; st.clockH = 9; st.clockM = 40;
    st.inventory = ['key', 'note', 'gear']; st.locks = [true, false, false];
    st.clues = ['Bookshelf: VII · III · IX · II'];
    render();
  } else if (name === 'keypad') {
    st.keypad = '739'; render(); panelDesk();
  } else if (name === 'end') {
    st.drawerOpen = true; st.clockOpen = true; st.clockH = 9; st.clockM = 40;
    st.inventory = ['key', 'note']; st.locks = [true, true, true];
    st.gearIn = true; st.symbols = [...SYMBOL_ORDER]; st.hints = 1;
    st.startAt = performance.now() - 214000; // fixed pose: 3:34, grade A
    render(); win();
  } else { showTitle(); render(); }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
else { showTitle(); render(); }
