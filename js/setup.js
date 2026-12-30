// Canvas, shared constants and image loading. Loaded before every other script.

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const WIDTH = 1400;
const HEIGHT = 1000;
const FLOOR = 960;          // y of the floor (the cat's feet)
const CAT_SCALE = 3.5;
const STEP = 1000 / 144;    // fixed physics timestep in ms

const skinList = ["White", "Calico", "Gray", "Tortoise", "Black", "Tabby"];

// Each image is downloaded once, even if it's requested again.
const imageCache = {};
const loading = { done: 0, total: 0 };

function loadImage(path) {
  if (!imageCache[path]) {
    loading.total++;
    imageCache[path] = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { loading.done++; resolve(img); };
      img.onerror = () => reject(new Error("Could not load " + path));
      img.src = path;
    });
  }
  return imageCache[path];
}

// loadFrames("White", "walk", 6) loads sprites/White/walk 1.png ... walk 6.png
function loadFrames(folder, name, count) {
  const paths = [];
  for (let i = 1; i <= count; i++) {
    paths.push("sprites/" + folder + "/" + name + " " + i + ".png");
  }
  return Promise.all(paths.map(loadImage));
}

function drawLoadingScreen() {
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "white";
  ctx.font = "50px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Loading... " + loading.done + " / " + loading.total, WIDTH / 2, HEIGHT / 2);
  ctx.textAlign = "left";
}
