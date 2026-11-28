// shots.js — deterministic poses for the screenshots.
// Each preset puts the game in one readable moment and freezes the loop
// so the shot is stable. This is only a posing helper; the game plays
// exactly the same without it.

import { createFarmer, FARMER_STATES } from './farmer.js';

export function registerShotHooks(game, actions) {
  function freeze() {
    game.frozen = true;
  }

  function poseGameplay() {
    actions.startRun();
    game.world.distance = 182;
    game.world.speed = 420;
    game.score = 1350;
    game.turkey.y = 640 - 150;
    game.turkey.jumping = true;
    game.turkey.vy = -220;
    game.farmer.gap = 26;
    game.farmer.state = FARMER_STATES.CORNER;
    game.farmer.shoutTimer = 1.2;
    game.farmer.x = 300 - 80 - 26 * 2.4;
    game.world.obstacles = [
      { kind: 'fence', x: 520, y: 576, w: 26, h: 64, passed: false },
      { kind: 'hay', x: 760, y: 588, w: 76, h: 52, passed: false, hideSpot: true },
      { kind: 'knifeThrow', x: 980, y: 470, w: 44, h: 22, vx: -260, spin: 0.8, passed: false },
    ];
    game.world.pickups = [
      { x: 620, y: 500, taken: false, bob: 0 },
      { x: 664, y: 480, taken: false, bob: 2 },
      { x: 708, y: 500, taken: false, bob: 4 },
    ];
    game.message = 'RUN! The farmer is coming!';
    game.messageUntil = game.now + 30;
    freeze();
  }

  function poseKitchen() {
    actions.startRun();
    game.world.distance = 640;
    game.world.speed = 540;
    game.score = 4850;
    game.lives = 2;
    game.turkey.y = 640;
    game.farmer.gap = 34;
    game.farmer.state = FARMER_STATES.CHASE;
    game.farmer.x = 300 - 80 - 34 * 2.4;
    game.world.obstacles = [
      { kind: 'oven', x: 560, y: 522, w: 108, h: 118, passed: false, flame: 1.2 },
      { kind: 'knifeFall', x: 830, y: 120, w: 30, h: 60, vy: 520, passed: false },
      { kind: 'pot', x: 1000, y: 584, w: 64, h: 56, passed: false },
    ];
    game.world.pickups = [
      { x: 720, y: 480, taken: false, bob: 1 },
      { x: 764, y: 470, taken: false, bob: 3 },
    ];
    game.message = 'The kitchen! Dodge the oven!';
    game.messageUntil = game.now + 30;
    freeze();
  }

  function poseEnd() {
    actions.startRun();
    game.world.distance = 743;
    game.score = 5920;
    game.lives = 0;
    game.farmer.gap = 4;
    game.farmer.x = 300 - 80 - 4 * 2.4;
    game.farmer.state = FARMER_STATES.CORNER;
    actions.endRun(false);
    freeze();
  }

  window.__gobbleShot = function (name) {
    game.frozen = false;
    if (name === 'title') {
      game.state = 'title';
      game.world.distance = 0;
      freeze();
      return 'title';
    }
    if (name === 'play') { poseGameplay(); return 'play'; }
    if (name === 'kitchen') { poseKitchen(); return 'kitchen'; }
    if (name === 'end') { poseEnd(); return 'end'; }
    return 'unknown';
  };
  window.__gobble = game;
}
