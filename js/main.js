import { Game } from "./game.js";
import { loadJSON, saveJSON } from "./utils.js";
import { playClick, playStart, playFinish } from "./audio.js";

const canvas = document.getElementById("gameCanvas");
const game = new Game(canvas);

let selectedCar = "#ff6600";
const carsOwned = loadJSON("desert_cars", ["#ff6600"]);

const menu = document.getElementById("menu");
const garage = document.getElementById("garage");
const result = document.getElementById("result");

function showScreen(screen) {
  [menu, garage, result].forEach(s => s.classList.add("hidden"));
  if (screen) screen.classList.remove("hidden");
}

document.getElementById("btn-start").onclick = () => {
  playStart();
  showScreen(null);
  game.start(selectedCar);
  requestAnimationFrame(loop);
};

document.getElementById("btn-garage").onclick = () => {
  playClick();
  showScreen(garage);
  renderGarage();
};

document.getElementById("btn-back").onclick = () => {
  playClick();
  showScreen(menu);
};

document.getElementById("btn-restart").onclick = () => {
  playStart();
  showScreen(null);
  game.start(selectedCar);
  requestAnimationFrame(loop);
};

document.getElementById("btn-menu").onclick = () => {
  playClick();
  showScreen(menu);
};

const keys = {};
window.addEventListener("keydown", e => {
  keys[e.key] = true;
  updateInput();
});
window.addEventListener("keyup", e => {
  keys[e.key] = false;
  updateInput();
});

function updateInput() {
  game.input.left  = keys["ArrowLeft"] || keys["a"];
  game.input.right = keys["ArrowRight"] || keys["d"];
  game.input.accel = keys["ArrowUp"] || keys["w"];
  game.input.brake = keys["ArrowDown"] || keys["s"];
  game.input.nitro = keys[" "] || keys["Shift"];
}

["left", "right", "accel", "brake", "nitro"].forEach(name => {
  const btn = document.getElementById(`btn-${name}`);
  if (!btn) return;
  const set = (v) => {
    game.input[name] = v;
    btn.classList.toggle("active", v);
  };
  btn.addEventListener("touchstart", e => { e.preventDefault(); set(true); });
  btn.addEventListener("touchend",   e => { e.preventDefault(); set(false); });
  btn.addEventListener("mousedown",  () => set(true));
  btn.addEventListener("mouseup",    () => set(false));
});

function renderGarage() {
  const list = document.getElementById("car-list");
  list.innerHTML = "";
  const available = [
    {color: "#ff6600", name: "Rusty", price: 0},
    {color: "#3366ff", name: "Blue Storm", price: 500},
    {color: "#33cc33", name: "Green Machine", price: 800},
    {color: "#cc33cc", name: "Purple Fury", price: 1200},
    {color: "#ffff33", name: "Gold Rush", price: 2000}
  ];

  available.forEach(car => {
    const owned = carsOwned.includes(car.color);
    const div = document.createElement("div");
    div.className = "car-card" + (selectedCar === car.color ? " selected" : "");
    div.innerHTML = `
      <div style="width:40px;height:60px;background:${car.color};margin:0 auto;border-radius:4px;"></div>
      <div>${car.name}</div>
      <button>${owned ? "SELECT" : "BUY " + car.price}</button>
    `;
    div.querySelector("button").onclick = () => {
      if (owned) {
        selectedCar = car.color;
        renderGarage();
      } else {
        carsOwned.push(car.color);
        saveJSON("desert_cars", carsOwned);
        selectedCar = car.color;
        renderGarage();
      }
    };
    list.appendChild(div);
  });
}

function updateHUD() {
  if (!game.player) return;
  document.getElementById("position").textContent = `Pos: \( {game.player.position} \){getSuffix(game.player.position)}`;
  document.getElementById("lap").textContent = `Lap: \( {Math.min(game.player.lap + 1, game.totalLaps)}/ \){game.totalLaps}`;
  document.getElementById("speed").textContent = `${Math.abs(Math.round(game.player.speed * 18))} km/h`;
  document.getElementById("nitro-fill").style.width = game.player.nitro + "%";
}

function getSuffix(n) {
  if (n === 1) return "st";
  if (n === 2) return "nd";
  if (n === 3) return "rd";
  return "th";
}

function loop() {
  game.update();
  game.draw();
  updateHUD();

  if (game.player && game.player.finished) {
    playFinish();
    showScreen(result);
    document.getElementById("result-title").textContent = 
      game.player.position === 1 ? "YOU WON!" : "RACE OVER";
    document.getElementById("result-text").textContent = 
      `Finished in \( {game.player.position} \){getSuffix(game.player.position)} place!`;
    return;
  }

  requestAnimationFrame(loop);
}

window.addEventListener("resize", () => game.resize());
showScreen(menu);