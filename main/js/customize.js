// ======================================================================
// customize.js - choosing your cat, and saving it  (customizeCat in your main.py)
// ======================================================================

// The best score you need to unlock each skin, in the same order as skinList.
// The same numbers as scoreList in your NEA. Change them to make skins easier or harder to get.
const UNLOCK_SCORES = [0, 300, 700, 1000, 1300, 1600];

// ---------- saving (localStorage) ----------
// Your NEA saved the high score and skin in an SQL database.
// The browser has something simpler: localStorage. It keeps text under a name,
// and it's still there after you close the page.
//   localStorage.setItem("name", value)   saves
//   localStorage.getItem("name")          loads (null if nothing is saved yet)
function loadBestScore() {
  return Number(localStorage.getItem("bestScore")) || 0;     // nothing saved yet -> 0
}
function saveBestScore(score) {
  localStorage.setItem("bestScore", score);
}
function loadChosenSkin() {
  const saved = localStorage.getItem("skin");
  if (skinList.includes(saved)) return saved;                // includes = Python's "in"
  return null;                                               // nothing (or nonsense) saved
}
function saveChosenSkin(skin) {
  localStorage.setItem("skin", skin);
}

function loadUnlocked() {
  return Number(localStorage.getItem("unlocked")) || 1;     // nothing saved yet -> only level 1
}
function saveUnlocked(howMany) {
  localStorage.setItem("unlocked", howMany);
}

function isUnlocked(skinNumber, best) {
  return best >= UNLOCK_SCORES[skinNumber];
}

// How many skins this best score unlocks (used to say "new skin unlocked!")
function countUnlocked(best) {
  let count = 0;
  for (let i = 0; i < skinList.length; i++) {
    if (isUnlocked(i, best)) count++;
  }
  return count;
}

// ---------- the pictures ----------
// Where the 6 frames go: 3 across, 2 down. Each frame is 256 x 224.
const FRAME_SPOTS = [
  { x: 216, y: 96 },  { x: 572, y: 96 },  { x: 928, y: 96 },
  { x: 216, y: 368 }, { x: 572, y: 368 }, { x: 928, y: 368 },
];
const FRAME_W = 256;
const FRAME_H = 224;

async function loadCustomize() {
  const img = (name) => loadImage("images/menu/" + name + ".png");
  return {
    background:    await img("customizeBackground"),   // shelf with a brick wall and the CUSTOMIZE sign
    frame:         await img("frame"),
    frameHover:    await img("frameHover"),            // lighter, for the mouse
    frameSelected: await img("frameSelected"),         // gold with a paw badge: your cat
    comingSoon:    await img("frameComingSoon"),       // the spare frame
    lock:          await img("lock"),
    back: new Button(await img("btn_back"), await img("btn_backHover"), 196, 704),
  };
}

// Is the mouse over this frame?
function mouseOverFrame(spot) {
  return mouse.x >= spot.x && mouse.x < spot.x + FRAME_W &&
         mouse.y >= spot.y && mouse.y < spot.y + FRAME_H;
}

// Draws the screen. Returns the skin you clicked on, or null if you didn't pick one.
// catFrames is menu.cats.frames from menu.js (it has the idle animation for every colour).
function drawCustomize(c, catFrames, best, chosen) {
  let picked = null;
  ctx.drawImage(c.background, 0, 0);

  for (let i = 0; i < FRAME_SPOTS.length; i++) {
    const spot = FRAME_SPOTS[i];

    // a spare frame with no skin for it yet
    if (i >= skinList.length) {
      ctx.drawImage(c.comingSoon, spot.x, spot.y);
      continue;                                   // continue = skip to the next frame, like Python
    }

    const skin = skinList[i];
    const unlocked = isUnlocked(i, best);
    const hovered = unlocked && mouseOverFrame(spot);

    // hovering an unlocked frame lifts it up a little, like your NEA did
    const lift = hovered ? 8 : 0;
    const x = spot.x - lift;
    const y = spot.y - lift;

    let frameImage = c.frame;
    if (skin === chosen) frameImage = c.frameSelected;
    else if (hovered) frameImage = c.frameHover;
    ctx.drawImage(frameImage, x, y);

    // the cat: its first idle picture, 4x like in the game
    const catImage = catFrames[skin].idle[0];
    if (!unlocked) ctx.filter = "brightness(0.25)";   // locked: a dark shadow of the cat
    ctx.drawImage(catImage, x + 28, y + 72, 200, 120);
    ctx.filter = "none";

    if (!unlocked) {
      ctx.drawImage(c.lock, x + 100, y + 72);
      // a little paper label saying what score you need
      ctx.fillStyle = "#3b2438";
      ctx.fillRect(x + 36, y + 166, 184, 36);
      ctx.fillStyle = "#fff4e6";
      ctx.fillRect(x + 40, y + 170, 176, 28);
      drawText("best " + UNLOCK_SCORES[i] + " to unlock", x + FRAME_W / 2, y + 192, "#3b2438", "center", 20);
    }

    if (hovered && mouse.clicked) picked = skin;
  }

  drawText("Your best: " + best, 1054, 780, "#3b2438", "center", 36);
  c.back.draw();
  return picked;
}
