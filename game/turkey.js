// turkey.js — the player: a turkey that runs, jumps, ducks and hides.
// Physics live here; the farmer and the world only ask it where it is.

import { PALETTE } from './art.js';

export const TURKEY_X = 300;
export const GROUND_Y = 640;

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,
    vy: 0,
    jumping: false,
    ducking: false,
    hiding: false,
    hideTimer: 0,
    invulnerableUntil: 0,
    runCycle: 0,
    flapping: 0,
    squash: 0,
  };
}

export function turkeyBounds(t) {
  const h = t.ducking ? 52 : 84;
  return { x: t.x - 34, y: t.y - h, w: 68, h };
}

export function turkeyJump(t, sounds, now) {
  if (t.hiding) return;
  if (!t.jumping) {
    t.jumping = true;
    t.vy = -760;
    t.flapping = 0.35;
    sounds.jump();
  }
}

export function turkeyDuck(t, on) {
  if (t.jumping) return;
  t.ducking = on;
}

export function turkeyHide(t, on) {
  if (t.jumping) return;
  t.hiding = on;
  if (on) t.hideTimer = 0;
}

export function updateTurkey(t, dt, now, speed) {
  t.runCycle += dt * (6 + speed * 0.004);
  if (t.flapping > 0) t.flapping -= dt;
  if (t.squash > 0) t.squash -= dt * 3;
  if (t.hiding) t.hideTimer += dt;
  if (t.jumping) {
    t.vy += 2100 * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.jumping = false;
      t.squash = 0.25;
    }
  }
}

export function drawTurkey(ctx, t, now) {
  const blink = now < t.invulnerableUntil && Math.floor(now * 14) % 2 === 0;
  ctx.save();
  ctx.translate(t.x, t.y);
  if (t.hiding) {
    ctx.globalAlpha = 0.35;
  } else if (blink) {
    ctx.globalAlpha = 0.35;
  }
  const squashY = t.squash > 0 ? 1 - t.squash * 0.25 : 1;
  const squashX = t.squash > 0 ? 1 + t.squash * 0.25 : 1;
  ctx.scale(squashX, squashY);
  if (t.ducking) ctx.scale(1.15, 0.62);

  const legSwing = Math.sin(t.runCycle * 2) * (t.jumping ? 0 : 9);
  // tail feathers
  ctx.fillStyle = PALETTE.feather;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-30, -58);
    ctx.rotate(i * 0.38 - 0.15);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i === 0 ? '#5b3a1a' : PALETTE.feather;
    ctx.beginPath();
    ctx.ellipse(0, -46, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.feather;
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -18);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // body
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(0, -42, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(0, -30, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  const wingFlap = t.flapping > 0 ? -0.9 : Math.sin(t.runCycle * 2) * 0.12;
  ctx.save();
  ctx.translate(-6, -46);
  ctx.rotate(wingFlap);
  ctx.fillStyle = PALETTE.feather;
  ctx.beginPath();
  ctx.ellipse(-8, 0, 20, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // neck + head
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(26, -72, 10, 22, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(32, -94, 13, 0, Math.PI * 2);
  ctx.fill();
  // beak + wattle + eye
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(42, -96);
  ctx.lineTo(56, -91);
  ctx.lineTo(42, -87);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f32';
  ctx.beginPath();
  ctx.ellipse(40, -84, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1a0e';
  ctx.beginPath();
  ctx.arc(35, -97, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // panic sweat when the farmer is near is drawn by the HUD, not the bird
  ctx.restore();
}
