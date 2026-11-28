// world.js — the road the turkey runs down: farmyard, then kitchen.
// Spawns fences, knives, ovens and corn; draws the scrolling scenery;
// answers the one question the loop asks: did anything touch the turkey?

import { PALETTE, drawPumpkin, drawHayBale, drawLeaf, drawKnife, drawCorn, roundRect } from './art.js';
import { GROUND_Y, turkeyBounds } from './turkey.js';

export const STAGES = [
  { name: 'THE FARMYARD', until: 400, sky: ['#f9b968', '#f2a65a'] },
  { name: 'THE KITCHEN', until: 1000, sky: ['#e8a04c', '#c96f3f'] },
];

export function stageFor(distance) {
  return distance < STAGES[0].until ? STAGES[0] : STAGES[1];
}

export function createWorld() {
  return {
    distance: 0,
    speed: 340,
    obstacles: [],
    pickups: [],
    decor: [],
    spawnTimer: 0.9,
    cornTimer: 0.5,
    scroll: 0,
    leaves: [],
    shake: 0,
  };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnObstacle(w, stage) {
  const kinds = stage === 0
    ? ['fence', 'fence', 'hay', 'knifeFall', 'knifeThrow']
    : ['oven', 'knifeThrow', 'knifeFall', 'pot', 'fence'];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const x = 1280 + 80;
  if (kind === 'fence') w.obstacles.push({ kind, x, y: GROUND_Y - 64, w: 26, h: 64, passed: false });
  if (kind === 'hay') w.obstacles.push({ kind, x, y: GROUND_Y - 52, w: 76, h: 52, passed: false, hideSpot: true });
  if (kind === 'pot') w.obstacles.push({ kind, x, y: GROUND_Y - 56, w: 64, h: 56, passed: false });
  if (kind === 'oven') w.obstacles.push({ kind, x, y: GROUND_Y - 118, w: 108, h: 118, passed: false, flame: Math.random() * 10 });
  if (kind === 'knifeFall') w.obstacles.push({ kind, x: x + Math.random() * 160, y: -60, w: 30, h: 60, vy: 520, passed: false });
  if (kind === 'knifeThrow') w.obstacles.push({ kind, x, y: GROUND_Y - 190 - Math.random() * 60, w: 44, h: 22, vx: -260, spin: 0, passed: false });
}

function spawnCorn(w) {
  const n = 3 + Math.floor(Math.random() * 3);
  const baseX = 1280 + 60;
  const arc = Math.random() < 0.5;
  for (let i = 0; i < n; i++) {
    w.pickups.push({
      x: baseX + i * 44,
      y: arc ? GROUND_Y - 150 - Math.sin((i / (n - 1)) * Math.PI) * 90 : GROUND_Y - 90,
      taken: false,
      bob: Math.random() * 6,
    });
  }
}

export function updateWorld(w, dt, stage, difficulty) {
  w.distance += (w.speed * dt) / 14; // ~14 px per metre
  w.scroll += w.speed * dt;
  w.speed = Math.min(620, 340 + w.distance * 0.24 + difficulty * 30);
  if (w.shake > 0) w.shake -= dt * 2;

  w.spawnTimer -= dt;
  if (w.spawnTimer <= 0) {
    spawnObstacle(w, stage);
    w.spawnTimer = Math.max(0.62, 1.35 - w.distance * 0.0006 - difficulty * 0.08) * (0.8 + Math.random() * 0.5);
  }
  w.cornTimer -= dt;
  if (w.cornTimer <= 0) {
    spawnCorn(w);
    w.cornTimer = 1.6 + Math.random() * 1.4;
  }

  for (const o of w.obstacles) {
    if (o.kind === 'knifeFall') { o.y += o.vy * dt; o.vy += 900 * dt; }
    else if (o.kind === 'knifeThrow') { o.x += (o.vx - w.speed) * dt; o.spin += dt * 9; }
    else o.x -= w.speed * dt;
    if (o.kind === 'oven') o.flame += dt * 6;
    if (!o.passed && o.x + o.w < 300) { o.passed = true; }
  }
  w.obstacles = w.obstacles.filter((o) => o.x > -220 && !(o.kind === 'knifeFall' && o.y > GROUND_Y + 40));
  for (const c of w.pickups) c.x -= w.speed * dt;
  w.pickups = w.pickups.filter((c) => c.x > -40 && !c.taken);

  // drifting leaves, purely decorative
  if (Math.random() < dt * 3) {
    w.leaves.push({
      x: 1280 + 20, y: 40 + Math.random() * 260,
      s: 0.7 + Math.random() * 0.9, vy: 26 + Math.random() * 30,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 2,
      color: [PALETTE.leafOrange, PALETTE.leafRed, PALETTE.leafYellow][Math.floor(Math.random() * 3)],
    });
  }
  for (const l of w.leaves) { l.x -= (w.speed * 0.25 + 20) * dt; l.y += l.vy * dt; l.rot += l.vr * dt; }
  w.leaves = w.leaves.filter((l) => l.x > -30 && l.y < 820);
}

// Returns { hit: obstacle|null, corn: number } for this frame.
export function checkCollisions(w, turkey, now) {
  const tb = turkeyBounds(turkey);
  let hit = null;
  for (const o of w.obstacles) {
    if (o.kind === 'knifeFall' && o.y < 0) continue;
    const box = { x: o.x, y: o.y, w: o.w, h: o.h };
    if (o.kind === 'knifeThrow') box.y = o.y - 11;
    if (overlap(tb, box)) { hit = o; break; }
  }
  let corn = 0;
  for (const c of w.pickups) {
    if (!c.taken && Math.abs(c.x - turkey.x) < 46 && Math.abs(c.y - (turkey.y - 46)) < 58) {
      c.taken = true;
      corn++;
    }
  }
  return { hit, corn };
}

export function nearestHideSpot(w, turkey) {
  for (const o of w.obstacles) {
    if (o.hideSpot && Math.abs(o.x + o.w / 2 - turkey.x) < 90) return o;
  }
  return null;
}

export function drawBackground(ctx, w, stage) {
  const sky = stageFor(w.distance).sky;
  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(1, sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 640);
  // sun
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 78, 0, Math.PI * 2);
  ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 520 - w.scroll * 0.08) % 1500 + 1500) % 1500 - 110;
    ctx.beginPath();
    ctx.ellipse(cx, 90 + i * 46, 74, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, 98 + i * 46, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant barn + silo in the farmyard, kitchen window in the kitchen
  if (stage === 0) {
    const bx = 900 - (w.scroll * 0.25 % 1600);
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(bx, 430, 220, 150);
    ctx.fillStyle = PALETTE.barnDark;
    ctx.beginPath();
    ctx.moveTo(bx - 16, 430);
    ctx.lineTo(bx + 110, 350);
    ctx.lineTo(bx + 236, 430);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(bx + 88, 500, 44, 80);
    ctx.fillStyle = '#cfd6dd';
    ctx.fillRect(180 - (w.scroll * 0.3 % 1600), 400, 60, 180);
    ctx.beginPath();
    ctx.ellipse(210 - (w.scroll * 0.3 % 1600), 400, 30, 22, 0, Math.PI, 0);
    ctx.fill();
  } else {
    // Kitchen header strip, just below the HUD bar, and lit windows.
    ctx.fillStyle = '#7e2c22';
    ctx.fillRect(0, 64, 1280, 36);
    ctx.fillStyle = '#f7c873';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('MRS. HENDERSON’S KITCHEN', 1260, 89);
    ctx.textAlign = 'left';
    for (let i = 0; i < 4; i++) {
      const wx = 120 + i * 300 - (w.scroll * 0.1 % 300);
      ctx.fillStyle = '#f7c873';
      ctx.fillRect(wx, 130, 130, 110);
      ctx.fillStyle = '#2b1a0e';
      ctx.fillRect(wx + 61, 130, 8, 110);
      ctx.fillRect(wx, 180, 130, 8);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(wx + 8, 138, 48, 36);
      ctx.fillRect(wx + 74, 196, 48, 36);
    }
  }
  // hills
  ctx.fillStyle = '#b5763a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= 1280; x += 80) {
    ctx.lineTo(x, 540 + Math.sin((x + w.scroll * 0.3) * 0.006) * 26);
  }
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  // ground
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, 640, 1280, 160);
  ctx.fillStyle = PALETTE.groundDark;
  ctx.fillRect(0, 640, 1280, 10);
  ctx.fillStyle = PALETTE.grass;
  for (let i = 0; i < 26; i++) {
    const gx = ((i * 97 - w.scroll) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(gx, 652, 4, 12);
    ctx.fillRect(gx + 6, 650, 3, 14);
  }
  // pumpkins parked along the road
  for (let i = 0; i < 4; i++) {
    const px = ((i * 410 + 240 - w.scroll) % 1500 + 1500) % 1500 - 110;
    drawPumpkin(ctx, px, 668, 0.9);
  }
  for (const l of w.leaves) drawLeaf(ctx, l.x, l.y, l.s, l.color, l.rot);
}

export function drawWorldObjects(ctx, w, turkey, now) {
  for (const c of w.pickups) drawCorn(ctx, c.x, c.y, 1, Math.sin(now * 3 + c.bob) * 4);
  for (const o of w.obstacles) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#7e5a33';
      ctx.fillRect(o.x, o.y, 8, 64);
      ctx.fillRect(o.x + 18, o.y, 8, 64);
      ctx.fillStyle = '#9c7444';
      ctx.fillRect(o.x - 6, o.y + 8, 38, 9);
      ctx.fillRect(o.x - 6, o.y + 32, 38, 9);
    }
    if (o.kind === 'hay') {
      drawHayBale(ctx, o.x + 38, o.y + 26, 1.15);
      ctx.fillStyle = 'rgba(58, 36, 16, 0.55)';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('HIDE (↓)', o.x - 6, o.y - 12);
    }
    if (o.kind === 'pot') {
      ctx.fillStyle = '#3f3f46';
      roundRect(ctx, o.x, o.y + 8, 64, 48, 8);
      ctx.fill();
      ctx.fillStyle = '#71717a';
      ctx.fillRect(o.x - 6, o.y, 76, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(o.x + 32, o.y + 2, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (o.kind === 'oven') {
      ctx.fillStyle = PALETTE.ovenGrey;
      roundRect(ctx, o.x, o.y, 108, 118, 10);
      ctx.fill();
      ctx.fillStyle = '#2e2e36';
      roundRect(ctx, o.x + 12, o.y + 18, 84, 62, 6);
      ctx.fill();
      // flames licking out of the oven door
      const fl = Math.sin(o.flame) * 6;
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(o.x + 22, o.y + 78);
      ctx.quadraticCurveTo(o.x + 32, o.y + 40 + fl, o.x + 42, o.y + 78);
      ctx.quadraticCurveTo(o.x + 56, o.y + 34 - fl, o.x + 70, o.y + 78);
      ctx.quadraticCurveTo(o.x + 84, o.y + 44 + fl, o.x + 96, o.y + 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.flameCore;
      ctx.beginPath();
      ctx.ellipse(o.x + 54, o.y + 72, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7c873';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('HOT OVEN!', o.x + 10, o.y - 10);
    }
    if (o.kind === 'knifeFall') {
      drawKnife(ctx, o.x + 15, o.y + 30, 1, Math.PI);
    }
    if (o.kind === 'knifeThrow') {
      drawKnife(ctx, o.x + 22, o.y, 1, o.spin);
    }
  }
}
