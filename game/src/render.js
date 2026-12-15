// Canvas painting for Mirrorharbor: layered harbor backdrops and a
// shape vocabulary of original props, all drawn from primitives.

import { PANEL_W, PANEL_H } from './scenes.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawBackdrop(ctx, level, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, level.sky[0]);
  sky.addColorStop(0.62, level.sky[1]);
  sky.addColorStop(1, level.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Far rooftops and hills.
  ctx.fillStyle = level.far;
  ctx.beginPath();
  ctx.moveTo(0, 210);
  const peaks = [70, 150, 120, 185, 140, 205, 160, 190];
  peaks.forEach((p, i) => ctx.lineTo((i + 1) * (PANEL_W / peaks.length), 210 - p * 0.42));
  ctx.lineTo(PANEL_W, 210);
  ctx.closePath();
  ctx.fill();

  // Mid quay band with arches.
  ctx.fillStyle = level.mid;
  ctx.fillRect(0, 205, PANEL_W, 92);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 18; x < PANEL_W; x += 76) {
    ctx.beginPath();
    ctx.arc(x + 24, 262, 24, Math.PI, 0);
    ctx.rect(x, 262, 48, 35);
    ctx.fill();
  }

  // Water with moving glints, then the near dock.
  ctx.fillStyle = level.water;
  ctx.fillRect(0, 297, PANEL_W, 118);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 308 + (i % 6) * 18;
    const x = ((i * 97 + Math.sin(t / 900 + i) * 8) % PANEL_W + PANEL_W) % PANEL_W;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26 + (i % 3) * 9, y);
    ctx.stroke();
  }
  ctx.fillStyle = level.ground;
  ctx.fillRect(0, 415, PANEL_W, PANEL_H - 415);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let x = 0; x < PANEL_W; x += 54) ctx.fillRect(x, 415, 3, PANEL_H - 415);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, 415, PANEL_W, 4);
}

const PAINTERS = {
  sun(ctx, o) {
    circle(ctx, o.x, o.y, 30 * o.s, o.color);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(o.x + Math.cos(a) * 38 * o.s, o.y + Math.sin(a) * 38 * o.s);
      ctx.lineTo(o.x + Math.cos(a) * 50 * o.s, o.y + Math.sin(a) * 50 * o.s);
      ctx.stroke();
    }
  },
  moon(ctx, o) {
    circle(ctx, o.x, o.y, 27 * o.s, o.color);
    circle(ctx, o.x + 13 * o.s, o.y - 7 * o.s, 23 * o.s, 'rgba(30,36,66,0.92)');
  },
  cloud(ctx, o) {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    const s = o.s;
    [[0, 0, 26], [-26, 6, 19], [27, 7, 20], [2, -12, 20]].forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(o.x + dx * s, o.y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  star(ctx, o) {
    ctx.fillStyle = o.variant === 1 ? '#ffe9a8' : '#ffffff';
    const r = (o.variant === 2 ? 5 : 3.4) * o.s;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 ? r * 0.42 : r;
      const x = o.x + Math.cos(a) * rad;
      const y = o.y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  },
  house(ctx, o) {
    const s = o.s;
    ctx.fillStyle = '#e8dcc4';
    rr(ctx, o.x - 30 * s, o.y - 8 * s, 60 * s, 46 * s, 3);
    ctx.fill();
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(o.x - 38 * s, o.y - 8 * s);
    ctx.lineTo(o.x, o.y - 42 * s);
    ctx.lineTo(o.x + 38 * s, o.y - 8 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a4030';
    rr(ctx, o.x - 8 * s, o.y + 12 * s, 16 * s, 26 * s, 6 * s);
    ctx.fill();
    ctx.fillStyle = o.variant === 1 ? '#ffd98a' : '#9fc4d8';
    rr(ctx, o.x - 24 * s, o.y + 4 * s, 13 * s, 13 * s, 2);
    ctx.fill();
    rr(ctx, o.x + 12 * s, o.y + 4 * s, 13 * s, 13 * s, 2);
    ctx.fill();
    if (o.variant === 2) circle(ctx, o.x, o.y - 24 * s, 6 * s, '#ffd98a');
  },
  tree(ctx, o) {
    const s = o.s;
    ctx.fillStyle = '#6b4a30';
    ctx.fillRect(o.x - 4 * s, o.y + 8 * s, 8 * s, 34 * s);
    circle(ctx, o.x, o.y - 16 * s, 27 * s, o.color);
    circle(ctx, o.x - 20 * s, o.y + 2 * s, 19 * s, o.color);
    circle(ctx, o.x + 20 * s, o.y + 2 * s, 19 * s, o.color);
    ctx.fillStyle = o.variant === 1 ? '#e84a4a' : '#f2c14e';
    [[-14, -22], [10, -30], [18, -6], [-4, -8]].forEach(([dx, dy]) =>
      circle(ctx, o.x + dx * s, o.y + dy * s, 4 * s, ctx.fillStyle));
  },
  lamp(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = '#2c3444';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 42 * s);
    ctx.lineTo(o.x, o.y - 26 * s);
    ctx.stroke();
    const glow = ctx.createRadialGradient(o.x, o.y - 34 * s, 2, o.x, o.y - 34 * s, 34 * s);
    glow.addColorStop(0, 'rgba(255,217,138,0.85)');
    glow.addColorStop(1, 'rgba(255,217,138,0)');
    circle(ctx, o.x, o.y - 34 * s, 34 * s, glow);
    circle(ctx, o.x, o.y - 34 * s, 11 * s, o.variant === 1 ? '#fff3c4' : o.color);
    ctx.fillStyle = '#2c3444';
    ctx.beginPath();
    ctx.moveTo(o.x - 15 * s, o.y - 42 * s);
    ctx.lineTo(o.x, o.y - 56 * s);
    ctx.lineTo(o.x + 15 * s, o.y - 42 * s);
    ctx.closePath();
    ctx.fill();
  },
  boat(ctx, o) {
    const s = o.s;
    const dir = o.flip ? -1 : 1;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(o.x - 42 * s, o.y + 12 * s);
    ctx.lineTo(o.x + 42 * s, o.y + 12 * s);
    ctx.lineTo(o.x + 28 * s, o.y + 32 * s);
    ctx.lineTo(o.x - 28 * s, o.y + 32 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a4030';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 12 * s);
    ctx.lineTo(o.x, o.y - 48 * s);
    ctx.stroke();
    ctx.fillStyle = o.variant === 1 ? '#f4ead8' : '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - 48 * s);
    ctx.lineTo(o.x + dir * 34 * s, o.y + 8 * s);
    ctx.lineTo(o.x, o.y + 8 * s);
    ctx.closePath();
    ctx.fill();
    if (o.variant === 2) {
      ctx.fillStyle = '#e84a4a';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - 48 * s);
      ctx.lineTo(o.x + dir * 18 * s, o.y - 42 * s);
      ctx.lineTo(o.x, o.y - 36 * s);
      ctx.closePath();
      ctx.fill();
    }
  },
  crate(ctx, o) {
    const s = o.s;
    ctx.fillStyle = o.color;
    rr(ctx, o.x - 24 * s, o.y - 20 * s, 48 * s, 42 * s, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(o.x - 24 * s, o.y - 20 * s, 48 * s, 42 * s);
    ctx.beginPath();
    ctx.moveTo(o.x - 24 * s, o.y - 20 * s);
    ctx.lineTo(o.x + 24 * s, o.y + 22 * s);
    ctx.moveTo(o.x + 24 * s, o.y - 20 * s);
    ctx.lineTo(o.x - 24 * s, o.y + 22 * s);
    ctx.stroke();
  },
  balloon(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = 'rgba(40,40,60,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 24 * s);
    ctx.quadraticCurveTo(o.x + (o.flip ? -10 : 10) * s, o.y + 44 * s, o.x, o.y + 62 * s);
    ctx.stroke();
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, 22 * s, 27 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(o.x - 8 * s, o.y - 10 * s, 6 * s, 10 * s, -0.4, 0, Math.PI * 2);
    ctx.fill();
    if (o.variant === 1) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(o.x - 22 * s, o.y - 4 * s, 44 * s, 8 * s);
    }
  },
  bird(ctx, o) {
    const s = o.s;
    const dir = o.flip ? -1 : 1;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, 20 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, o.x + dir * 18 * s, o.y - 9 * s, 9 * s, o.color);
    ctx.fillStyle = '#f2a13a';
    ctx.beginPath();
    ctx.moveTo(o.x + dir * 26 * s, o.y - 9 * s);
    ctx.lineTo(o.x + dir * 38 * s, o.y - 5 * s);
    ctx.lineTo(o.x + dir * 26 * s, o.y - 3 * s);
    ctx.closePath();
    ctx.fill();
    circle(ctx, o.x + dir * 20 * s, o.y - 11 * s, 2.4 * s, '#1c2434');
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(o.x - dir * 2 * s, o.y, 12 * s, 0.3, 2.4);
    ctx.stroke();
    ctx.strokeStyle = '#f2a13a';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(o.x - 4 * s, o.y + 11 * s);
    ctx.lineTo(o.x - 4 * s, o.y + 22 * s);
    ctx.moveTo(o.x + 6 * s, o.y + 11 * s);
    ctx.lineTo(o.x + 6 * s, o.y + 22 * s);
    ctx.stroke();
  },
  flower(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = '#4a7d3a';
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 30 * s);
    ctx.quadraticCurveTo(o.x + (o.flip ? -8 : 8) * s, o.y + 12 * s, o.x, o.y);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, o.x + Math.cos(a) * 12 * s, o.y - 8 * s + Math.sin(a) * 12 * s, 9 * s, o.color);
    }
    circle(ctx, o.x, o.y - 8 * s, 7 * s, '#f2c14e');
  },
  sign(ctx, o) {
    const s = o.s;
    const dir = o.flip ? -1 : 1;
    ctx.fillStyle = '#6b4a30';
    ctx.fillRect(o.x - 3 * s, o.y - 6 * s, 6 * s, 48 * s);
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(o.x - dir * 26 * s, o.y - 30 * s);
    ctx.lineTo(o.x + dir * 16 * s, o.y - 30 * s);
    ctx.lineTo(o.x + dir * 30 * s, o.y - 18 * s);
    ctx.lineTo(o.x + dir * 16 * s, o.y - 6 * s);
    ctx.lineTo(o.x - dir * 26 * s, o.y - 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    circle(ctx, o.x - dir * 8 * s, o.y - 18 * s, 5 * s, ctx.fillStyle);
    if (o.variant === 1) circle(ctx, o.x + dir * 8 * s, o.y - 18 * s, 5 * s, '#ffffff');
  },
  barrel(ctx, o) {
    const s = o.s;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, 22 * s, 30 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3 * s;
    [-16, 0, 16].forEach((dy) => {
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + dy * s, 21 * s, 7 * s, 0, 0, Math.PI);
      ctx.stroke();
    });
  },
  umbrella(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = '#4a3a2c';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - 6 * s);
    ctx.lineTo(o.x, o.y + 44 * s);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#f4ead8' : o.color;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - 34 * s);
      ctx.arc(o.x, o.y - 6 * s, 44 * s, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
      ctx.closePath();
      ctx.fill();
    }
  },
  cat(ctx, o) {
    const s = o.s;
    const dir = o.flip ? -1 : 1;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y + 12 * s, 22 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, o.x + dir * 16 * s, o.y - 8 * s, 13 * s, o.color);
    [[8, -18], [22, -18]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(o.x + dir * (dx - 6) * s, o.y + dy * s);
      ctx.lineTo(o.x + dir * dx * s, o.y + (dy - 12) * s);
      ctx.lineTo(o.x + dir * (dx + 6) * s, o.y + dy * s);
      ctx.closePath();
      ctx.fill();
    });
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(o.x - dir * 20 * s, o.y + 14 * s);
    ctx.quadraticCurveTo(o.x - dir * 36 * s, o.y - 6 * s, o.x - dir * 28 * s, o.y - 22 * s);
    ctx.stroke();
    circle(ctx, o.x + dir * 20 * s, o.y - 10 * s, 2.4 * s, '#1c2434');
    if (o.variant === 1) {
      ctx.strokeStyle = '#e84a4a';
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.arc(o.x + dir * 14 * s, o.y + 2 * s, 10 * s, 0.4, 2.2);
      ctx.stroke();
    }
  },
  kite(ctx, o) {
    const s = o.s;
    const dir = o.flip ? -1 : 1;
    ctx.strokeStyle = 'rgba(40,40,60,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 30 * s);
    ctx.quadraticCurveTo(o.x + dir * 16 * s, o.y + 58 * s, o.x + dir * 6 * s, o.y + 84 * s);
    ctx.stroke();
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - 34 * s);
    ctx.lineTo(o.x + 24 * s, o.y);
    ctx.lineTo(o.x, o.y + 34 * s);
    ctx.lineTo(o.x - 24 * s, o.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - 34 * s);
    ctx.lineTo(o.x + 24 * s, o.y);
    ctx.lineTo(o.x, o.y);
    ctx.closePath();
    ctx.fill();
  },
  buoy(ctx, o) {
    const s = o.s;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(o.x - 18 * s, o.y + 22 * s);
    ctx.lineTo(o.x, o.y - 26 * s);
    ctx.lineTo(o.x + 18 * s, o.y + 22 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(o.x - 12 * s, o.y + 2 * s, 24 * s, 8 * s);
    circle(ctx, o.x, o.y - 30 * s, 6 * s, o.variant === 1 ? '#ffd98a' : '#e84a4a');
  },
  window(ctx, o) {
    const s = o.s;
    ctx.fillStyle = '#3a3f52';
    rr(ctx, o.x - 13 * s, o.y - 16 * s, 26 * s, 32 * s, 3);
    ctx.fill();
    ctx.fillStyle = o.variant === 1 ? '#ffd98a' : '#a8c8dc';
    rr(ctx, o.x - 10 * s, o.y - 13 * s, 20 * s, 26 * s, 2);
    ctx.fill();
    ctx.strokeStyle = '#3a3f52';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - 13 * s);
    ctx.lineTo(o.x, o.y + 13 * s);
    ctx.moveTo(o.x - 10 * s, o.y);
    ctx.lineTo(o.x + 10 * s, o.y);
    ctx.stroke();
  },
  tuft(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 3.4 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + i * 6 * s, o.y + 14 * s);
      ctx.quadraticCurveTo(o.x + i * 9 * s, o.y - 6 * s, o.x + i * 12 * s, o.y - 18 * s);
      ctx.stroke();
    }
  },
  pebble(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, 15 * o.s, 9 * o.s, o.variant * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(o.x - 4 * o.s, o.y - 3 * o.s, 6 * o.s, 3.4 * o.s, -0.4, 0, Math.PI * 2);
    ctx.fill();
  },
  dot(ctx, o) {
    circle(ctx, o.x, o.y, (o.variant === 2 ? 10 : 7) * o.s, o.color);
    circle(ctx, o.x, o.y, 3 * o.s, 'rgba(255,255,255,0.7)');
  },
  shell(ctx, o) {
    const s = o.s;
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.arc(o.x, o.y + 8 * s, 15 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2.2 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + 8 * s);
      ctx.lineTo(o.x + i * 7 * s, o.y - 6 * s);
      ctx.stroke();
    }
  },
};

export function drawPanel(ctx, level, objects, t) {
  ctx.save();
  rr(ctx, 0, 0, PANEL_W, PANEL_H, 12);
  ctx.clip();
  drawBackdrop(ctx, level, t);
  for (const obj of objects) {
    if (obj.gone) continue;
    const paint = PAINTERS[obj.kind];
    if (paint) paint(ctx, obj);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  shade.addColorStop(0, 'rgba(255,255,255,0.07)');
  shade.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
  ctx.strokeStyle = 'rgba(244,234,216,0.5)';
  ctx.lineWidth = 2;
  rr(ctx, 1, 1, PANEL_W - 2, PANEL_H - 2, 12);
  ctx.stroke();
}

export function drawMarker(ctx, x, y, r, t, fresh) {
  const pulse = fresh ? 1 + Math.sin(t / 130) * 0.08 : 1;
  ctx.save();
  ctx.strokeStyle = '#37e08b';
  ctx.lineWidth = 4.5;
  ctx.shadowColor = 'rgba(55,224,139,0.8)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, r * pulse - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
