// farmer.js — the pursuer. Three moods: CHASE, SEARCH and CORNER.
// He never teleports: his gap to the turkey opens and closes by the rules,
// so a careful run can pull away and a sloppy one gets caught.

import { PALETTE, roundRect } from './art.js';
import { GROUND_Y } from './turkey.js';

export const FARMER_STATES = { CHASE: 'chase', SEARCH: 'search', CORNER: 'corner' };

export function createFarmer() {
  return {
    gap: 62, // metres of daylight between farmer and turkey; 0 = caught
    state: FARMER_STATES.CHASE,
    searchTimer: 0,
    walkCycle: 0,
    shoutTimer: 0,
    x: 90,
  };
}

// The farmer closes in when the turkey stumbles and falls back when it
// runs clean. Returns true when the gap hits zero (caught).
export function updateFarmer(f, dt, turkeyHiding, turkeyStumbled, cleanRun) {
  if (turkeyHiding) {
    f.state = FARMER_STATES.SEARCH;
    f.searchTimer += dt;
    // Searching is slow, but the longer the turkey hides in one spot,
    // the closer his search wanders to it.
    f.gap -= dt * (1.2 + Math.min(3, f.searchTimer * 0.35));
  } else {
    f.searchTimer = 0;
    if (f.gap < 22) {
      f.state = FARMER_STATES.CORNER;
      f.gap -= dt * 2.0;
    } else {
      f.state = FARMER_STATES.CHASE;
      f.gap -= dt * 0.55;
    }
  }
  if (turkeyStumbled) f.gap -= 5;
  if (cleanRun) f.gap += dt * 1.6;
  if (f.gap > 90) f.gap = 90;
  f.walkCycle += dt * (f.state === FARMER_STATES.CORNER ? 14 : 9);
  f.shoutTimer -= dt;
  if (f.state === FARMER_STATES.CORNER && f.shoutTimer <= 0) f.shoutTimer = 1.4;
  // On screen he stands left of the turkey; a small gap puts him right
  // behind the bird, a big gap leaves him at the left edge, still visible.
  f.x = 300 - 80 - f.gap * 2.4;
  return f.gap <= 0;
}

export function farmerShouting(f) {
  return f.state === FARMER_STATES.CORNER && f.shoutTimer > 0.9;
}

export function drawFarmer(ctx, f) {
  if (f.x < -140) return;
  ctx.save();
  ctx.translate(f.x, GROUND_Y);
  const swing = Math.sin(f.walkCycle) * 10;
  const lean = f.state === FARMER_STATES.CORNER ? 0.22 : 0.08;
  ctx.rotate(lean);
  // legs (overalls)
  ctx.strokeStyle = PALETTE.farmerBlue;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#4a2f1a';
  ctx.beginPath();
  ctx.ellipse(-8 + swing, -4, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - swing, -4, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // torso: red shirt + blue overalls bib
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -24, -108, 48, 60, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerBlue;
  ctx.fillRect(-18, -108, 36, 26);
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.arc(-9, -96, 3, 0, Math.PI * 2);
  ctx.arc(9, -96, 3, 0, Math.PI * 2);
  ctx.fill();
  // arms: one reaching forward with the net, one pumping
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(18, -96);
  ctx.lineTo(44, -78 + Math.sin(f.walkCycle) * 4);
  ctx.moveTo(-18, -96);
  ctx.lineTo(-40, -70 - Math.sin(f.walkCycle) * 4);
  ctx.stroke();
  // butterfly net in the reaching hand
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, -78);
  ctx.lineTo(66, -96);
  ctx.stroke();
  ctx.strokeStyle = '#d7dbe2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(76, -104, 16, 12, 0.5, 0, Math.PI * 2);
  ctx.stroke();
  // head, beard, straw hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(4, -126, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(6, -114, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1a0e';
  ctx.beginPath();
  ctx.arc(10, -130, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(4, -140, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -158, 24, 18);
  ctx.fillStyle = '#a63d2f';
  ctx.fillRect(-8, -144, 24, 5);
  ctx.restore();

  if (farmerShouting(f)) {
    ctx.save();
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = '#7e2c22';
    ctx.lineWidth = 5;
    const msg = f.state === FARMER_STATES.CORNER ? 'COME BACK!' : 'GOBBLE GOBBLE!';
    const tx = Math.max(12, f.x - 30);
    ctx.strokeText(msg, tx, GROUND_Y - 190);
    ctx.fillText(msg, tx, GROUND_Y - 190);
    ctx.restore();
  }
}
