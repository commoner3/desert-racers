import { angleDiff } from "./utils.js";

export function updateAI(car, track, dt) {
  if (car.finished) return;

  const target = track.checkpoints[car.checkpoint % track.checkpoints.length];
  const dx = target.x - car.x;
  const dy = target.y - car.y;
  const targetAngle = Math.atan2(dx, -dy);

  const diff = angleDiff(car.angle, targetAngle);

  if (diff > 0.1) car.angle += car.turnSpeed * 0.9;
  else if (diff < -0.1) car.angle -= car.turnSpeed * 0.9;

  car.speed += car.accel * 0.85;
  if (Math.abs(diff) > 0.6) car.speed *= 0.97;

  car.speed *= car.friction;
  car.speed = Math.min(car.maxSpeed, car.speed);

  car.x += Math.sin(car.angle) * car.speed;
  car.y -= Math.cos(car.angle) * car.speed;
}