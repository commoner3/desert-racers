export class PowerUp {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = 18;
    this.active = true;
    this.timer = 0;
  }

  update() {
    this.timer++;
  }

  draw(ctx) {
    if (!this.active) return;
    ctx.save();
    ctx.translate(this.x, this.y);

    const colors = {
      boost: "#ff3300",
      shield: "#33aaff",
      oil: "#222",
      nitro: "#ffaa00"
    };

    ctx.fillStyle = colors[this.type] || "#fff";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + Math.sin(this.timer * 0.1) * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(this.type[0].toUpperCase(), 0, 4);

    ctx.restore();
  }
}

export function createPowerUps(track) {
  const types = ["boost", "shield", "oil", "nitro"];
  const list = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = Math.min(track.width, track.height) * 0.32;
    list.push(new PowerUp(
      track.width/2 + Math.cos(angle) * r,
      track.height/2 + Math.sin(angle) * r,
      types[i % types.length]
    ));
  }
  return list;
}