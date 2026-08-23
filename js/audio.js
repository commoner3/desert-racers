let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "square", volume = 0.15) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

export function playEngine() {
  playTone(90 + Math.random() * 20, 0.08, "sawtooth", 0.04);
}

export function playNitro() {
  playTone(180, 0.15, "sawtooth", 0.12);
  setTimeout(() => playTone(220, 0.1, "sawtooth", 0.08), 50);
}

export function playBoost() {
  playTone(300, 0.2, "square", 0.15);
  setTimeout(() => playTone(450, 0.15, "square", 0.1), 80);
}

export function playShield() {
  playTone(600, 0.25, "sine", 0.12);
  setTimeout(() => playTone(800, 0.2, "sine", 0.08), 100);
}

export function playOil() {
  playTone(120, 0.3, "triangle", 0.1);
  setTimeout(() => playTone(80, 0.25, "triangle", 0.08), 120);
}

export function playPickup() {
  playTone(523, 0.08, "sine", 0.15);
  setTimeout(() => playTone(659, 0.08, "sine", 0.12), 70);
  setTimeout(() => playTone(784, 0.12, "sine", 0.1), 140);
}

export function playCrash() {
  playTone(150, 0.15, "sawtooth", 0.2);
  setTimeout(() => playTone(90, 0.25, "sawtooth", 0.15), 60);
}

export function playFinish() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.2, "sine", 0.15), i * 120);
  });
}

export function playClick() {
  playTone(800, 0.05, "square", 0.08);
}

export function playStart() {
  playTone(400, 0.1, "square", 0.12);
  setTimeout(() => playTone(600, 0.15, "square", 0.12), 150);
}