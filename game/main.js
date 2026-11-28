// main.js — Gobble Escape: the loop, the screens, the HUD and the rules.
// States: title → playing → caught | escaped, with restart from any end.
// Keyboard: Space / ↑ jump · ↓ duck or hide in hay · M mute · R restart.
// Mouse: click to jump, click the on-screen buttons to start / restart.

import { PALETTE } from './art.js';
import { createSoundBank } from './audio.js';
import { createTurkey, updateTurkey, drawTurkey, turkeyJump, turkeyDuck, turkeyHide, GROUND_Y } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, FARMER_STATES } from './farmer.js';
import { createWorld, updateWorld, checkCollisions, nearestHideSpot, drawBackground, drawWorldObjects, stageFor, STAGES } from './world.js';
import { registerShotHooks } from './shots.js';

const VIEW_W = 1280;
const VIEW_H = 800;
const ESCAPE_DISTANCE = 1000;
const START_LIVES = 3;

export function startTurkeyRun(canvas) {
  const ctx = canvas.getContext('2d');
  const sounds = createSoundBank();
  const game = {
    state: 'title',
    score: 0,
    best: 0,
    lives: START_LIVES,
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(),
    now: 0,
    last: 0,
    frozen: false,
    flash: 0,
    message: '',
    messageUntil: 0,
    cleanStreak: 0,
    muted: false,
    startedAt: 0,
  };
  try {
    game.best = Number(window.localStorage.getItem('gobble-escape-best') || 0) || 0;
  } catch (e) { game.best = 0; }

  function showMessage(text, seconds) {
    game.message = text;
    game.messageUntil = game.now + seconds;
  }

  function startRun() {
    game.turkey = createTurkey();
    game.farmer = createFarmer();
    game.world = createWorld();
    game.score = 0;
    game.lives = START_LIVES;
    game.state = 'playing';
    game.cleanStreak = 0;
    game.startedAt = game.now;
    sounds.unlock();
    sounds.startMusic();
    sounds.gobble();
    showMessage('RUN! The farmer is coming!', 2.2);
  }

  function endRun(escaped) {
    game.state = escaped ? 'escaped' : 'caught';
    sounds.stopMusic();
    if (escaped) sounds.escaped();
    else sounds.caught();
    const dist = Math.floor(game.world.distance);
    if (dist > game.best) {
      game.best = dist;
      try { window.localStorage.setItem('gobble-escape-best', String(dist)); } catch (e) { /* storage may be off */ }
    }
  }

  function hurtTurkey(obstacle) {
    const now = game.now;
    if (now < game.turkey.invulnerableUntil) return;
    game.lives -= 1;
    game.turkey.invulnerableUntil = now + 1.6;
    game.world.shake = 0.5;
    game.flash = 0.35;
    sounds.thud();
    game.farmer.gap = Math.max(6, game.farmer.gap - 6);
    showMessage(obstacle.kind === 'oven' ? 'OUCH! The oven singed your tail!' : 'OUCH! A carving knife!', 1.6);
    if (game.lives <= 0) endRun(false);
  }

  function update(dt) {
    const w = game.world;
    const t = game.turkey;
    const stage = stageFor(w.distance) === STAGES[0] ? 0 : 1;
    updateWorld(w, dt, stage, stage);
    updateTurkey(t, dt, game.now, w.speed);

    const hideSpot = nearestHideSpot(w, t);
    const hiding = t.hiding && hideSpot;
    if (t.hiding && !hideSpot) turkeyHide(t, false);

    const { hit, corn } = checkCollisions(w, t, game.now);
    if (corn > 0) {
      game.score += corn * 50;
      sounds.pickup();
    }
    if (hit) {
      hurtTurkey(hit);
      w.obstacles.splice(w.obstacles.indexOf(hit), 1);
    }

    game.cleanStreak += dt;
    const stumbled = !!hit;
    const caughtByFarmer = updateFarmer(game.farmer, dt, hiding, stumbled, game.cleanStreak > 6);
    if (stumbled) game.cleanStreak = 0;
    if (game.farmer.state === FARMER_STATES.CORNER && Math.random() < dt * 0.5) sounds.alarm();
    if (caughtByFarmer) {
      showMessage('The farmer grabbed you!', 0);
      endRun(false);
      return;
    }
    if (w.distance >= ESCAPE_DISTANCE) {
      game.score += 1000 + game.lives * 250;
      endRun(true);
      return;
    }
    if (hideSpot && !t.hiding) showMessage('Haystack! Press ↓ to HIDE', 1.2);
  }

  function drawHud() {
    const w = game.world;
    const dist = Math.floor(w.distance);
    ctx.save();
    ctx.fillStyle = 'rgba(58, 36, 16, 0.88)';
    ctx.fillRect(0, 0, VIEW_W, 64);
    ctx.fillStyle = '#f7c873';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('🦃 GOBBLE ESCAPE', 20, 42);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(`SCORE ${game.score}`, 330, 42);
    ctx.fillText(`DISTANCE ${dist}m / ${ESCAPE_DISTANCE}m`, 560, 42);
    ctx.fillStyle = '#ff8a8a';
    ctx.fillText('♥'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, START_LIVES - game.lives)), 950, 42);
    ctx.fillStyle = '#f7c873';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(stageFor(w.distance).name, 1260, 42);
    ctx.textAlign = 'left';
    // farmer proximity bar
    const gapFrac = Math.max(0, Math.min(1, game.farmer.gap / 90));
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(330, 70, 300, 14);
    ctx.fillStyle = gapFrac < 0.25 ? '#e0483e' : gapFrac < 0.5 ? '#e8912d' : '#7fb069';
    ctx.fillRect(330, 70, 300 * (1 - gapFrac), 14);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(game.farmer.state === FARMER_STATES.SEARCH ? 'FARMER IS SEARCHING…' : gapFrac < 0.25 ? 'HE IS RIGHT BEHIND YOU!' : 'FARMER DISTANCE', 640, 83);
    if (game.message && game.now < game.messageUntil) {
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#7e2c22';
      ctx.lineWidth = 6;
      ctx.strokeText(game.message, 330, 140);
      ctx.fillText(game.message, 330, 140);
    }
    ctx.restore();
  }

  function drawTitle() {
    const w = game.world;
    drawBackground(ctx, w, 0);
    // a calm farmyard behind the title: turkey + farmer posed
    drawTurkey(ctx, game.turkey, game.now);
    ctx.save();
    ctx.fillStyle = 'rgba(58, 36, 16, 0.42)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#f7c873';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE ESCAPE', 640, 220);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('The turkey that refused to be Thanksgiving dinner.', 640, 285);
    ctx.font = '26px Georgia, serif';
    ctx.fillText('Outrun the farmer. Dodge the oven and the carving knives.', 640, 330);
    ctx.fillText('Hide in the haystacks. Grab the corn. Reach 1000m and you are free!', 640, 368);
    ctx.fillStyle = '#a63d2f';
    ctx.fillRect(440, 420, 400, 72, 12);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('▶  START THE ESCAPE', 640, 467);
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ — duck & hide in hay      M — sound', 640, 540);
    ctx.fillText(`Best escape so far: ${game.best}m   ·   Farmyard → Kitchen   ·   3 lives`, 640, 578);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = '#f2c89b';
    ctx.fillText('An original game — all art drawn in code, all sounds synthesized.', 640, 640);
    ctx.restore();
  }

  function drawEnd(escaped) {
    const w = game.world;
    drawBackground(ctx, w, stageFor(w.distance) === STAGES[0] ? 0 : 1);
    drawWorldObjects(ctx, w, game.turkey, game.now);
    drawFarmer(ctx, game.farmer);
    drawTurkey(ctx, game.turkey, game.now);
    ctx.save();
    ctx.fillStyle = escaped ? 'rgba(63, 122, 52, 0.72)' : 'rgba(126, 44, 34, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText(escaped ? '🦃 YOU ESCAPED!' : 'CAUGHT!', 640, 240);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(
      escaped
        ? 'You outran the farmer, dodged the oven and the knives —'
        : 'The farmer finally got his Thanksgiving dinner…',
      640, 310,
    );
    ctx.fillText(
      escaped ? 'no turkey dinner this year. Happy Thanksgiving!' : '…or did he? The turkey always runs again.',
      640, 352,
    );
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = '#f7c873';
    ctx.fillText(`SCORE ${game.score}   ·   DISTANCE ${Math.floor(w.distance)}m   ·   BEST ${game.best}m`, 640, 430);
    ctx.fillStyle = '#a63d2f';
    ctx.fillRect(440, 480, 400, 72, 12);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('↻  RUN AGAIN  (R)', 640, 526);
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Tip: hide in a haystack when the farmer closes in — but do not linger.', 640, 600);
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (game.world.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10 * game.world.shake, (Math.random() - 0.5) * 10 * game.world.shake);
    }
    if (game.state === 'title') { drawTitle(); ctx.restore(); return; }
    const stage = stageFor(game.world.distance) === STAGES[0] ? 0 : 1;
    drawBackground(ctx, game.world, stage);
    drawWorldObjects(ctx, game.world, game.turkey, game.now);
    drawFarmer(ctx, game.farmer);
    drawTurkey(ctx, game.turkey, game.now);
    drawHud();
    if (game.state === 'caught') drawEnd(false);
    if (game.state === 'escaped') drawEnd(true);
    if (game.flash > 0) {
      ctx.fillStyle = `rgba(224, 72, 62, ${game.flash})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    ctx.restore();
  }

  function frame(ts) {
    const now = ts / 1000;
    const dt = Math.min(0.05, game.last ? now - game.last : 0.016);
    game.last = now;
    game.now = now;
    if (game.flash > 0) game.flash -= dt;
    if (!game.frozen && game.state === 'playing') update(dt);
    if (!game.frozen && game.state === 'title') game.world.scroll += 24 * dt;
    render();
    window.requestAnimationFrame(frame);
  }

  function onKey(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') startRun();
      else turkeyJump(game.turkey, sounds, game.now);
    }
    if (e.code === 'ArrowDown') {
      e.preventDefault();
      if (game.state === 'playing') {
        const spot = nearestHideSpot(game.world, game.turkey);
        if (spot) turkeyHide(game.turkey, true);
        else turkeyDuck(game.turkey, true);
      }
    }
    if (e.code === 'KeyR' && (game.state === 'caught' || game.state === 'escaped')) startRun();
    if (e.code === 'KeyM') {
      game.muted = sounds.toggleMute();
      showMessage(game.muted ? 'Sound off' : 'Sound on', 1);
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowDown' && game.state === 'playing') {
      turkeyDuck(game.turkey, false);
      turkeyHide(game.turkey, false);
    }
  }

  function onClick(e) {
    sounds.unlock();
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const y = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    if (game.state === 'title') {
      if (x > 440 && x < 840 && y > 420 && y < 492) startRun();
      return;
    }
    if (game.state === 'caught' || game.state === 'escaped') {
      if (x > 440 && x < 840 && y > 480 && y < 552) startRun();
      return;
    }
    if (y > 620) turkeyJump(game.turkey, sounds, game.now);
    else turkeyJump(game.turkey, sounds, game.now);
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onClick);
  registerShotHooks(game, { startRun, endRun });
  window.requestAnimationFrame(frame);
  return game;
}

// Booting: the page loads this module directly, so start the game on its
// canvas as soon as the module runs.
if (typeof document !== 'undefined') {
  const stage = document.getElementById('stage');
  if (stage) startTurkeyRun(stage);
}
