import { Car } from "./car.js";
import { TRACKS, drawTrack } from "./track.js";
import { createPowerUps } from "./powerup.js";
import { updateAI } from "./ai.js";
import { dist } from "./utils.js";
import { playNitro, playBoost, playShield, playOil, playPickup, playCrash, playEngine } from "./audio.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.trackIndex = 0;
    this.track = TRACKS[0];
    this.cars = [];
    this.powerUps = [];
    this.camera = {x: 0, y: 0};
    this.raceStarted = false;
    this.totalLaps = 3;
    this.input = {left: false, right: false, accel: false, brake: false, nitro: false};
  }

  start(selectedCarColor = "#ff6600") {
    this.track = TRACKS[this.trackIndex];
    this.cars = [];
    this.powerUps = createPowerUps(this.track);

    const start = this.track.start;
    this.player = new Car(start.x, start.y, start.angle, selectedCarColor, true);
    this.cars.push(this.player);

    const colors = ["#3366ff", "#33cc33", "#cc33cc", "#ffff33"];
    for (let i = 0; i < 4; i++) {
      const ai = new Car(
        start.x + (i + 1) * 40,
        start.y + 30,
        start.angle,
        colors[i]
      );
      ai.maxSpeed = 5.8 + Math.random() * 0.8;
      this.cars.push(ai);
    }

    this.raceStarted = true;
    this.resize();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  update() {
    if (!this.raceStarted) return;

    this.player.update(this.input, 1);

    // Engine & Nitro sounds
    if (this.player.speed > 1.5 && Math.random() < 0.3) {
      playEngine();
    }
    if (this.input.nitro && this.player.nitro > 0 && Math.random() < 0.4) {
      playNitro();
    }

    for (let i = 1; i < this.cars.length; i++) {
      updateAI(this.cars[i], this.track, 1);
    }

    // Checkpoints & laps
    for (const car of this.cars) {
      const cp = this.track.checkpoints[car.checkpoint % this.track.checkpoints.length];
      if (dist(car.x, car.y, cp.x, cp.y) < 60) {
        car.checkpoint++;
        if (car.checkpoint % this.track.checkpoints.length === 0) {
          car.lap++;
          if (car.lap >= this.totalLaps) {
            car.finished = true;
          }
        }
      }
    }

    // Power-ups
    for (const p of this.powerUps) {
      p.update();
      if (!p.active) continue;
      for (const car of this.cars) {
        if (dist(car.x, car.y, p.x, p.y) < 30) {
          this.applyPowerUp(car, p.type);
          p.active = false;
          setTimeout(() => { p.active = true; }, 5000);
        }
      }
    }

    // Wall collision
    for (const car of this.cars) {
      for (const w of this.track.walls) {
        if (car.x > w.x && car.x < w.x + w.w &&
            car.y > w.y && car.y < w.y + w.h) {
          car.speed *= -0.4;
          car.x -= Math.sin(car.angle) * 10;
          car.y += Math.cos(car.angle) * 10;

          if (car.isPlayer) playCrash();
        }
      }
    }

    // Ranking
    this.cars.sort((a, b) => {
      const progressA = a.lap * 1000 + a.checkpoint;
      const progressB = b.lap * 1000 + b.checkpoint;
      return progressB - progressA;
    });
    this.cars.forEach((c, i) => c.position = i + 1);

    this.camera.x = this.player.x - this.canvas.width / 2;
    this.camera.y = this.player.y - this.canvas.height / 2;
  }

  applyPowerUp(car, type) {
    if (type === "boost") {
      car.boostTimer = 90;
      if (car.isPlayer) playBoost();
    }
    if (type === "shield") {
      car.shieldTimer = 180;
      if (car.isPlayer) playShield();
    }
    if (type === "oil") {
      car.oilTimer = 60;
      if (car.isPlayer) playOil();
    }
    if (type === "nitro") {
      car.nitro = Math.min(100, car.nitro + 40);
      if (car.isPlayer) playPickup();
    }

    if (car.isPlayer && type !== "nitro") {
      playPickup();
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.translate(-this.camera.x, -this.camera.y);

    drawTrack(ctx, this.track);

    for (const p of this.powerUps) p.draw(ctx);
    for (const car of this.cars) car.draw(ctx);

    ctx.restore();
  }
}