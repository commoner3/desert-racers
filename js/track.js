export const TRACKS = [
  {
    name: "Sandy Dunes",
    width: 1600,
    height: 1200,
    checkpoints: [
      {x: 800, y: 200},
      {x: 1400, y: 600},
      {x: 800, y: 1000},
      {x: 200, y: 600}
    ],
    walls: [
      {x: 50, y: 50, w: 1500, h: 20},
      {x: 50, y: 1130, w: 1500, h: 20},
      {x: 50, y: 50, w: 20, h: 1100},
      {x: 1530, y: 50, w: 20, h: 1100},
      {x: 600, y: 450, w: 400, h: 30},
      {x: 300, y: 700, w: 30, h: 200},
      {x: 1200, y: 300, w: 30, h: 250}
    ],
    start: {x: 800, y: 150, angle: 0}
  },
  {
    name: "Canyon Loop",
    width: 1800,
    height: 1400,
    checkpoints: [
      {x: 900, y: 200},
      {x: 1600, y: 700},
      {x: 900, y: 1200},
      {x: 200, y: 700}
    ],
    walls: [
      {x: 40, y: 40, w: 1720, h: 20},
      {x: 40, y: 1340, w: 1720, h: 20},
      {x: 40, y: 40, w: 20, h: 1320},
      {x: 1740, y: 40, w: 20, h: 1320},
      {x: 500, y: 500, w: 800, h: 40},
      {x: 700, y: 900, w: 40, h: 300}
    ],
    start: {x: 900, y: 150, angle: 0}
  }
];

export function drawTrack(ctx, track) {
  ctx.fillStyle = "#c2a26b";
  ctx.fillRect(0, 0, track.width, track.height);

  ctx.strokeStyle = "#5a4a2a";
  ctx.lineWidth = 120;
  ctx.beginPath();
  ctx.ellipse(track.width/2, track.height/2, track.width/2 - 180, track.height/2 - 150, 0, 0, Math.PI*2);
  ctx.stroke();

  ctx.strokeStyle = "#e8d8a0";
  ctx.lineWidth = 4;
  ctx.setLineDash([30, 30]);
  ctx.beginPath();
  ctx.ellipse(track.width/2, track.height/2, track.width/2 - 180, track.height/2 - 150, 0, 0, Math.PI*2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#3d2b1a";
  for (const w of track.walls) {
    ctx.fillRect(w.x, w.y, w.w, w.h);
  }

  ctx.fillStyle = "rgba(0,255,100,0.25)";
  for (const cp of track.checkpoints) {
    ctx.beginPath();
    ctx.arc(cp.x, cp.y, 40, 0, Math.PI*2);
    ctx.fill();
  }
}