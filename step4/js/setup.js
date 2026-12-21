// ======================================================================
// setup.js - the canvas, the game's settings, and loading pictures
// Loaded first (see index.html), so every other file can use these.
// ======================================================================

// ---------- the game window ----------
// Pygame: SCREEN = pygame.display.set_mode((1400, 1000))
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;   // keep the pixel art sharp

// ---------- settings (change these to tweak the game) ----------
const WIDTH = 1400;
const HEIGHT = 1000;
const FLOOR = 960;          // the y value of the floor (bottom of the cat's feet)
const CAT_SCALE = 4;        // 1 art pixel = 4 screen pixels
const GAME_LENGTH = 15;     // seconds per game
const STEP = 1000 / 144;    // one game update = 1/144 of a second (see the fixed timestep in game.js)

const skinList = ["White", "Calico", "Gray", "Tortoise", "Black"];

// ---------- loading pictures ----------
// Pygame: pygame.image.load("...") gives you the picture straight away.
// The browser downloads it in the background, so we wait for it with "await".
function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load " + path));
    img.src = path;
  });
}

// Loads a list of frames, e.g. loadFrames("White", "walk", 6) loads "walk 1.png" ... "walk 6.png".
// Same idea as the self.walk.append(...) lines in charClass.py, but in a loop.
async function loadFrames(colour, name, count) {
  const frames = [];
  for (let i = 1; i <= count; i++) {
    frames.push(await loadImage("sprites/" + colour + "/" + name + " " + i + ".png"));
  }
  return frames;
}
