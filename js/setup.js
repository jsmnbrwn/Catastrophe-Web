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

function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load " + path));
    img.src = path;
  });
}

// loadFrames("White", "walk", 6) loads sprites/White/walk 1.png ... walk 6.png
async function loadFrames(folder, name, count) {
  const frames = [];
  for (let i = 1; i <= count; i++) {
    frames.push(await loadImage("sprites/" + folder + "/" + name + " " + i + ".png"));
  }
  return frames;
}
