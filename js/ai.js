import { angleDiff } from "./utils.js";

/**
 * AI Configuration - Tune these values to adjust difficulty and behavior
 */
const AI_CONFIG = {
  // Turning behavior
  turnInfluence: 0.9,        // Multiplier for turn speed (0.5-1.0)
  angleThreshold: 0.1,       // Radians - dead zone for steering
  
  // Acceleration behavior
  accelInfluence: 0.85,      // Multiplier for acceleration (0.5-1.0)
  
  // Braking on sharp turns
  slipFriction: 0.97,        // Friction applied during sharp turns
  sharpTurnThreshold: 0.6,   // Radians - angle difference considered "sharp"
  
  // Checkpoint navigation
  checkpointProximity: 20,   // Distance to consider checkpoint reached early
  stuckThreshold: 0.01,      // Speed threshold to detect stuck AI
  stuckFrames: 60,           // Frames to wait before considering AI stuck
  reversSpeed: 0.5,          // Reverse speed multiplier
};

/**
 * Updates AI car behavior for one frame
 * @param {Object} car - Car object with x, y, angle, speed, etc.
 * @param {Object} track - Track object with checkpoints array
 * @param {number} dt - Delta time since last frame
 */
export function updateAI(car, track, dt) {
  if (car.finished) return;
  
  // Validate inputs
  if (!track.checkpoints || track.checkpoints.length === 0) {
    console.warn("AI: No checkpoints available");
    return;
  }

  // Initialize AI state if needed
  if (!car.aiState) {
    car.aiState = {
      stuckCounter: 0,
      lastX: car.x,
      lastY: car.y,
      difficulty: car.difficulty || "normal" // easy, normal, hard
    };
  }

  // Get current target checkpoint
  const target = track.checkpoints[car.checkpoint % track.checkpoints.length];
  const dx = target.x - car.x;
  const dy = target.y - car.y;
  const distance = Math.hypot(dx, dy);
  
  // Check if checkpoint reached
  if (distance < AI_CONFIG.checkpointProximity) {
    car.checkpoint++;
  }

  // Calculate target angle and steering
  const targetAngle = Math.atan2(dx, -dy);
  const diff = angleDiff(car.angle, targetAngle);

  // Steering with dead zone
  if (diff > AI_CONFIG.angleThreshold) {
    car.angle += car.turnSpeed * AI_CONFIG.turnInfluence * getDifficultyModifier(car.aiState.difficulty, "turn");
  } else if (diff < -AI_CONFIG.angleThreshold) {
    car.angle -= car.turnSpeed * AI_CONFIG.turnInfluence * getDifficultyModifier(car.aiState.difficulty, "turn");
  }

  // Acceleration with difficulty scaling
  car.speed += car.accel * AI_CONFIG.accelInfluence * getDifficultyModifier(car.aiState.difficulty, "accel");
  
  // Brake harder on sharp turns
  if (Math.abs(diff) > AI_CONFIG.sharpTurnThreshold) {
    car.speed *= AI_CONFIG.slipFriction;
  }

  // Apply friction and max speed
  car.speed *= car.friction;
  car.speed = Math.min(car.maxSpeed, car.speed);

  // Detect if AI is stuck and reverse
  if (isAIStuck(car)) {
    car.speed = -car.maxSpeed * AI_CONFIG.reversSpeed;
    car.aiState.stuckCounter++;
  } else {
    car.aiState.stuckCounter = 0;
  }

  // Update position
  car.x += Math.sin(car.angle) * car.speed;
  car.y -= Math.cos(car.angle) * car.speed;
  
  // Update last position for stuck detection
  car.aiState.lastX = car.x;
  car.aiState.lastY = car.y;
}

/**
 * Detect if AI car is stuck (not moving)
 * @param {Object} car - Car object
 * @returns {boolean} True if car appears stuck
 */
function isAIStuck(car) {
  const movement = Math.hypot(
    car.x - car.aiState.lastX,
    car.y - car.aiState.lastY
  );
  
  if (movement < AI_CONFIG.stuckThreshold) {
    car.aiState.stuckCounter++;
    return car.aiState.stuckCounter > AI_CONFIG.stuckFrames;
  }
  
  return false;
}

/**
 * Get difficulty modifier for AI behavior
 * @param {string} difficulty - "easy", "normal", or "hard"
 * @param {string} aspect - "turn" or "accel"
 * @returns {number} Multiplier for the aspect
 */
function getDifficultyModifier(difficulty, aspect) {
  const modifiers = {
    easy: { turn: 0.6, accel: 0.6 },
    normal: { turn: 1.0, accel: 1.0 },
    hard: { turn: 1.3, accel: 1.2 }
  };
  
  return modifiers[difficulty]?.[aspect] ?? 1.0;
}
