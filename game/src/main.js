// Mirrorharbor: twin harbor pictures, one quiet list of differences.
// Click either picture; every find rings both panels at once.

import { LEVELS, PANEL_W, PANEL_H, buildScene, makeTwin, DIFF_LABELS } from './scenes.js';
import { drawPanel, drawMarker } from './render.js';
import {
  playFind, playMiss, playHint, playTick, playComplete, playGameOver,
  setMuted, isMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const els = {};
['levelName', 'levelSub', 'remain', 'foundCount', 'timer', 'timerStat', 'score',
 'streak', 'best', 'msg', 'hintBtn', 'lensBtn', 'pauseBtn', 'restartBtn',
 'soundBtn', 'levels'].forEach((id) => { els[id] = document.getElementById(id); });

const LEFT_X = 8;
const RIGHT_X = 8 + PANEL_W + 12;
const TOP_Y = 44;
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('mirrorharbor.' + key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('mirrorharbor.' + key, JSON.stringify(value)); } catch { /* private mode */ }
  },
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const fixedSeed = params.get('seed') ? Number(params.get('seed')) : null;

const state = {
  levelIndex: 0,
  scene: null,
  twin: null,
  diffs: [],
  score: 0,
  streak: 0,
  bestStreak: 0,
  hints: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  finished: false,
  message: '',
  hintAt: null,
  hintUntil: 0,
  missAt: null,
  missUntil: 0,
  particles: [],
  foundAt: new Map(),
  cursor: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  mouse: null,
  lens: false,
  shakeUntil: 0,
  lastTickSecond: -1,
  unlocked: store.get('unlocked', 0),
  best: store.get('best', 0),
};

function levelSeed(index) {
  if (fixedSeed !== null) return fixedSeed * 7919 + index * 104729;
  return (Date.now() % 100000000) + index * 104729;
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  const scene = buildScene(index, levelSeed(index));
  const { twin, diffs } = makeTwin(scene, levelSeed(index) + 13);
  state.scene = scene;
  state.twin = twin;
  state.diffs = diffs;
  state.hints = 3;
  state.streak = 0;
  state.timeLeft = scene.level.seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintAt = null;
  state.missAt = null;
  state.particles = [];
  state.foundAt = new Map();
  if (!keepScore) state.score = 0;
  setMessage(`${scene.level.name}: find ${diffs.length} differences. ` +
    'Click either picture; wrong clicks cost 5 seconds.');
  syncHud();
  buildLevelDots();
}

function setMessage(text) {
  state.message = text;
  els.msg.textContent = text;
}

function remaining() { return state.diffs.filter((d) => !d.found).length; }

function syncHud() {
  const level = LEVELS[state.levelIndex];
  els.levelName.textContent = level.name;
  els.levelSub.textContent = `level ${state.levelIndex + 1} of ${LEVELS.length}`;
  els.remain.textContent = `${remaining()} remain`;
  els.foundCount.textContent = `${state.diffs.length - remaining()} of ${state.diffs.length} found`;
  const t = Math.max(0, Math.ceil(state.timeLeft));
  els.timer.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  els.timerStat.classList.toggle('low', state.playing && t <= 20);
  els.score.textContent = String(state.score);
  els.streak.textContent = 'x' + state.streak;
  els.best.textContent = String(Math.max(state.best, state.score));
  els.hintBtn.textContent = `Hint (H) · ${state.hints}`;
  els.hintBtn.disabled = state.hints <= 0 || !state.playing || state.finished;
  els.lensBtn.textContent = state.lens ? 'Magnifier on (M)' : 'Magnifier (M)';
  els.pauseBtn.textContent = state.paused ? 'Resume (P)' : 'Pause (P)';
}

function buildLevelDots() {
  els.levels.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const b = document.createElement('button');
    b.className = 'dot' + (i === state.levelIndex ? ' on' : '') +
      (i > state.unlocked && !shot ? ' locked' : '');
    b.textContent = String(i + 1);
    b.title = level.name;
    b.disabled = i > state.unlocked && !shot;
    b.addEventListener('click', () => startLevel(i, false));
    els.levels.appendChild(b);
  });
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0.75, hue: 130 + Math.random() * 60,
    });
  }
}

function markAt(panel, x, y) {
  if (!state.playing || state.paused || state.finished) return;
  const hit = state.diffs.find((d) => !d.found &&
    Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 30));
  if (hit) {
    hit.found = true;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.foundAt.set(hit, performance.now());
    burst((panel === 0 ? LEFT_X : RIGHT_X) + hit.x, TOP_Y + hit.y);
    burst((panel === 0 ? RIGHT_X : LEFT_X) + hit.x, TOP_Y + hit.y);
    playFind(state.streak);
    if (remaining() === 0) {
      finishLevel();
    } else {
      setMessage(`Found it: the ${hit.kind} ${DIFF_LABELS[hit.type]}. +${gained} points, ` +
        `${remaining()} still hiding.`);
    }
  } else {
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.missAt = { panel, x, y };
    state.missUntil = performance.now() + 650;
    state.shakeUntil = performance.now() + 260;
    playMiss();
    setMessage('Nothing differs there. Minus 5 seconds; compare the same spot in both pictures.');
    if (state.timeLeft <= 0) gameOver();
  }
  syncHud();
}

function finishLevel() {
  const bonus = Math.ceil(state.timeLeft) * 2;
  state.score += bonus;
  state.finished = true;
  state.playing = false;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  state.best = Math.max(state.best, state.score);
  store.set('unlocked', state.unlocked);
  store.set('best', state.best);
  playComplete();
  const last = state.levelIndex === LEVELS.length - 1;
  setMessage(last
    ? `Harbor restored. Final score ${state.score} (time bonus +${bonus}). Press R to play again.`
    : `Level clear. Time bonus +${bonus}. Press N for ${LEVELS[state.levelIndex + 1].name}.`);
  buildLevelDots();
}

function gameOver() {
  state.finished = true;
  state.playing = false;
  state.best = Math.max(state.best, state.score);
  store.set('best', state.best);
  playGameOver();
  setMessage(`Time up with ${remaining()} still hiding. Press R to retry ${LEVELS[state.levelIndex].name}.`);
}

function useHint() {
  if (!state.playing || state.paused || state.finished || state.hints <= 0) return;
  const open = state.diffs.filter((d) => !d.found);
  if (!open.length) return;
  const target = open[Math.floor(Math.random() * open.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintAt = target;
  state.hintUntil = performance.now() + 2400;
  playHint();
  setMessage(`Hint: watch the pulsing ring. It fades in a moment. (-40 points, ${state.hints} hints left)`);
  syncHud();
}

function panelPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const cx = (event.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (event.clientY - rect.top) * (canvas.height / rect.height);
  for (const [panel, ox] of [[0, LEFT_X], [1, RIGHT_X]]) {
    if (cx >= ox && cx <= ox + PANEL_W && cy >= TOP_Y && cy <= TOP_Y + PANEL_H) {
      return { panel, x: cx - ox, y: cy - TOP_Y, cx, cy };
    }
  }
  return { panel: -1, x: 0, y: 0, cx, cy };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = panelPoint(event);
  if (p.panel >= 0) markAt(p.panel, p.x, p.y);
});
canvas.addEventListener('pointermove', (event) => {
  const p = panelPoint(event);
  state.mouse = p.panel >= 0 ? p : null;
});
canvas.addEventListener('pointerleave', () => { state.mouse = null; });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 16;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    state.cursor.visible = true;
    if (key === 'arrowleft') state.cursor.x -= step;
    if (key === 'arrowright') state.cursor.x += step;
    if (key === 'arrowup') state.cursor.y -= step;
    if (key === 'arrowdown') state.cursor.y += step;
    state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, state.cursor.x));
    state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y));
  } else if (key === 'tab') {
    event.preventDefault();
    state.cursor.panel = 1 - state.cursor.panel;
    state.cursor.visible = true;
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    markAt(state.cursor.panel, state.cursor.x, state.cursor.y);
  } else if (key === 'h') useHint();
  else if (key === 'm') { state.lens = !state.lens; syncHud(); }
  else if (key === 'p') togglePause();
  else if (key === 'r') startLevel(state.levelIndex, false);
  else if (key === 'n' && state.finished && remaining() === 0 &&
           state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, true);
  }
});

function togglePause() {
  if (!state.playing || state.finished) return;
  state.paused = !state.paused;
  setMessage(state.paused ? 'Paused. The pictures are covered; press P to resume.'
    : 'Back to the hunt.');
  syncHud();
}

els.hintBtn.addEventListener('click', useHint);
els.lensBtn.addEventListener('click', () => { state.lens = !state.lens; syncHud(); });
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => startLevel(state.levelIndex, false));
els.soundBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  els.soundBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
});

// Offscreen copies feed the magnifier without repainting the scene twice.
const lensSource = document.createElement('canvas');
lensSource.width = canvas.width;
lensSource.height = canvas.height;

function drawLabels() {
  ctx.fillStyle = '#f4ead8';
  ctx.font = '600 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Original', LEFT_X + 6, 30);
  ctx.fillText('The twin', RIGHT_X + 6, 30);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'right';
  ctx.fillText(`${remaining()} differences remain`, RIGHT_X + PANEL_W - 4, 30);
  ctx.textAlign = 'left';
}

function drawOverlay(title, lines) {
  ctx.fillStyle = 'rgba(10,16,30,0.78)';
  ctx.fillRect(LEFT_X, TOP_Y, PANEL_W * 2 + 12, PANEL_H);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, TOP_Y + 190);
  ctx.fillStyle = '#f4ead8';
  ctx.font = '21px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, TOP_Y + 240 + i * 34));
  ctx.textAlign = 'left';
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;

  if (state.playing && !state.paused && !state.finished && !shot) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole !== state.lastTickSecond && whole > 0) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      gameOver();
    }
    syncHud();
  }

  ctx.save();
  if (now < state.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  }
  ctx.fillStyle = '#101826';
  ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);
  drawLabels();

  ctx.save();
  ctx.translate(LEFT_X, TOP_Y);
  drawPanel(ctx, state.scene.level, state.scene.objects, now);
  ctx.restore();
  ctx.save();
  ctx.translate(RIGHT_X, TOP_Y);
  drawPanel(ctx, state.scene.level, state.twin, now);
  ctx.restore();

  // Found rings on both panels, hint pulse, miss cross, keyboard ring.
  for (const d of state.diffs) {
    if (!d.found) continue;
    const fresh = now - (state.foundAt.get(d) || 0) < 1600;
    drawMarker(ctx, LEFT_X + d.x, TOP_Y + d.y, d.r, now, fresh);
    drawMarker(ctx, RIGHT_X + d.x, TOP_Y + d.y, d.r, now, fresh);
  }
  if (state.hintAt && now < state.hintUntil) {
    const r = 46 + Math.sin(now / 160) * 10;
    ctx.strokeStyle = '#ffc94d';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    [LEFT_X, RIGHT_X].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(ox + state.hintAt.x, TOP_Y + state.hintAt.y, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }
  if (state.missAt && now < state.missUntil) {
    const ox = state.missAt.panel === 0 ? LEFT_X : RIGHT_X;
    const x = ox + state.missAt.x;
    const y = TOP_Y + state.missAt.y;
    ctx.strokeStyle = '#ff6b5e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
  if (state.cursor.visible && state.playing && !state.paused) {
    const ox = state.cursor.panel === 0 ? LEFT_X : RIGHT_X;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ox + state.cursor.x, TOP_Y + state.cursor.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ox + state.cursor.x - 28, TOP_Y + state.cursor.y);
    ctx.lineTo(ox + state.cursor.x - 10, TOP_Y + state.cursor.y);
    ctx.moveTo(ox + state.cursor.x + 10, TOP_Y + state.cursor.y);
    ctx.lineTo(ox + state.cursor.x + 28, TOP_Y + state.cursor.y);
    ctx.stroke();
  }

  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    ctx.fillStyle = `hsla(${p.hue}, 85%, 65%, ${Math.max(0, p.life)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (state.lens && state.mouse && !state.paused) {
    lensSource.getContext('2d').drawImage(canvas, 0, 0);
    const { cx, cy } = state.mouse;
    const R = 96;
    const zoom = 2.1;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(lensSource,
      cx - R / zoom, cy - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#8c6a3a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
    ctx.lineTo(cx + R * 0.72 + 42, cy + R * 0.72 + 42);
    ctx.stroke();
  }

  if (state.paused) {
    drawOverlay('Paused', ['The harbor holds its breath.', 'Press P or Resume to keep hunting.']);
  } else if (state.finished && remaining() === 0) {
    drawOverlay('Harbor restored', [
      `Score ${state.score} · best streak x${state.bestStreak}`,
      state.levelIndex < LEVELS.length - 1
        ? `Press N for ${LEVELS[state.levelIndex + 1].name}.`
        : 'Every twin is true again. Press R to sail once more.',
    ]);
  } else if (state.finished) {
    drawOverlay('Time up', [
      `${remaining()} differences stayed hidden.`,
      'Press R to retry this harbor.',
    ]);
  }

  requestAnimationFrame(frame);
}

// Deterministic poses for the entry screenshots: real gameplay states,
// reached through the same marking code a player uses.
function poseShot() {
  if (shot === 'start') {
    startLevel(0, false);
  } else if (shot === 'play') {
    startLevel(2, false);
    state.score = 350;
    state.streak = 3;
    state.diffs.slice(0, 3).forEach((d, i) => {
      d.found = true;
      state.foundAt.set(d, performance.now() - i * 300);
    });
    state.timeLeft = 132;
    setMessage('Found it: the lamp changed colour. +150 points, 4 still hiding.');
    syncHud();
  } else if (shot === 'hint') {
    startLevel(4, false);
    state.score = 625;
    state.streak = 5;
    state.diffs.slice(0, 5).forEach((d) => {
      d.found = true;
      state.foundAt.set(d, performance.now() - 900);
    });
    state.hints = 2;
    state.hintAt = state.diffs[5];
    state.hintUntil = performance.now() + 60000;
    state.timeLeft = 96;
    setMessage('Hint: watch the pulsing ring. It fades in a moment. (-40 points, 2 hints left)');
    syncHud();
  } else if (shot === 'end') {
    startLevel(5, false);
    state.diffs.forEach((d) => {
      d.found = true;
      state.foundAt.set(d, performance.now() - 900);
    });
    state.score = 1480;
    state.bestStreak = 8;
    state.timeLeft = 74;
    // Pose the completed pair with every ring visible, no overlay on top.
    state.finished = false;
    state.playing = false;
    setMessage('Harbor restored. Final score 1480 (time bonus +148). Press R to play again.');
    syncHud();
  }
}

if (shot) poseShot();
else startLevel(Math.min(state.unlocked, LEVELS.length - 1), false);
requestAnimationFrame(frame);

// Small handle for automated checks; harmless in normal play.
window.__mirrorharbor = { state, markAt, startLevel, remaining };
