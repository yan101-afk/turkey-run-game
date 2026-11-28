// art.js — the autumn palette and the small canvas shapes every scene shares.
// Nothing here knows about game rules; it only knows how things look.

export const PALETTE = {
  skyTop: '#f9b968',
  skyMid: '#f7c873',
  skyLow: '#f2a65a',
  ground: '#8a5a2b',
  groundDark: '#6b4423',
  grass: '#c98a3d',
  hay: '#e8b64c',
  hayDark: '#c98f2e',
  barnRed: '#a63d2f',
  barnDark: '#7e2c22',
  leafOrange: '#e07840',
  leafRed: '#c94f32',
  leafYellow: '#eab308',
  cream: '#fff3d6',
  ink: '#3a2410',
  turkeyBrown: '#8d5a2b',
  turkeyDark: '#6b3f1d',
  feather: '#b5763a',
  farmerBlue: '#3b5b8c',
  farmerShirt: '#c94f32',
  ovenGrey: '#5b5b66',
  flame: '#ff7a1a',
  flameCore: '#ffd23f',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawPumpkin(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d95f27';
  ctx.beginPath();
  ctx.ellipse(-7, 0, 7, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 0, 7, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7e2c22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(2, -19, 6, -20);
  ctx.stroke();
  ctx.fillStyle = '#3f7a34';
  ctx.beginPath();
  ctx.ellipse(8, -15, 7, 3.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHayBale(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hayDark;
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 - Math.abs(i) * 6, 24 - Math.abs(i) * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLeaf(ctx, x, y, s, color, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(8, -4, 6, 5);
  ctx.quadraticCurveTo(0, 10, -6, 5);
  ctx.quadraticCurveTo(-8, -4, 0, -9);
  ctx.fill();
  ctx.restore();
}

export function drawKnife(ctx, x, y, s, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.fillStyle = '#d7dbe2';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(10, -14, 8, 4);
  ctx.lineTo(-2, 4);
  ctx.quadraticCurveTo(-8, -12, 0, -26);
  ctx.fill();
  ctx.strokeStyle = '#9aa1ad';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#3a2410';
  roundRect(ctx, -5, 4, 10, 18, 4);
  ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, x, y, s, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f7a34';
  ctx.beginPath();
  ctx.ellipse(-7, 4, 8, 4, 0.6, 0, Math.PI * 2);
  ctx.ellipse(7, 4, 8, 4, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a91f';
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.arc(c * 4, r * 7, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
