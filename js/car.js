export class Car {
  constructor(x, y, angle, color, isPlayer = false) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.color = color;
    this.isPlayer = isPlayer;

    this.speed = 0;
    this.maxSpeed = isPlayer ? 7.5 : 6.2;
    this.accel = 0.18;
    this.friction = 0.96;
    this.turnSpeed = 0.055;
    this.width = 28;
    this.height = 48;

    this.nitro = 100;
    this.nitroActive = false;
    this.drift = 0;

    this.lap = 0;
    this.checkpoint = 0;
    this.finished = false;
    this.position = 1;

    this.boostTimer = 0;
    this.shieldTimer = 0;
    this.oilTimer = 0;
  }

  update(input, dt) {
    if (this.finished) return;

    if (this.isPlayer && input.nitro && this.nitro > 0) {
      this.nitroActive = true;
      this.nitro -= 0.6;
      this.speed += 0.25;
    } else {
      this.nitroActive = false;
      if (this.nitro < 100) this.nitro += 0.15;
    }

    if (input.accel) this.speed += this.accel;
    if (input.brake) this.speed -= this.accel * 1.4;

    this.speed *= this.friction;

    const max = this.boostTimer > 0 ? this.maxSpeed * 1.45 : this.maxSpeed;
    this.speed = Math.max(-2, Math.min(max, this.speed));

    const steerFactor = Math.min(1, Math.abs(this.speed) / 3);
    if (input.left) this.angle -= this.turnSpeed * steerFactor;
    if (input.right) this.angle += this.turnSpeed * steerFactor;

    if (Math.abs(this.speed) > 4 && (input.left || input.right)) {
      this.drift = Math.min(1, this.drift + 0.05);
    } else {
      this.drift *= 0.9;
    }

    this.x += Math.sin(this.angle) * this.speed;
    this.y -= Math.cos(this.angle) * this.speed;

    if (this.boostTimer > 0) this.boostTimer--;
    if (this.shieldTimer > 0) this.shieldTimer--;
    if (this.oilTimer > 0) {
      this.oilTimer--;
      this.speed *= 0.92;
      this.angle += (Math.random() - 0.5) * 0.08;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(-this.width/2 + 4, -this.height/2 + 4, this.width, this.height);

    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);

    ctx.fillStyle = "#222";
    ctx.fillRect(-this.width/2 + 4, -this.height/2 + 8, this.width - 8, 12);

    if (this.nitroActive || this.boostTimer > 0) {
      ctx.fillStyle = "#ff6600";
      ctx.beginPath();
      ctx.moveTo(-8, this.height/2);
      ctx.lineTo(0, this.height/2 + 18 + Math.random()*6);
      ctx.lineTo(8, this.height/2);
      ctx.fill();
    }

    if (this.shieldTimer > 0) {
      ctx.strokeStyle = "rgba(100,200,255,0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}