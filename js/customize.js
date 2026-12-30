// Skin selection screen, skin unlocks, and saving progress in localStorage.

// Best score needed to unlock each skin, in skinList order
const UNLOCK_SCORES = [0, 300, 700, 1000, 1300, 1600];

// ---------- Saved progress ----------

function loadBestScore() {
  return Number(localStorage.getItem("bestScore")) || 0;
}
function saveBestScore(score) {
  localStorage.setItem("bestScore", score);
}
function loadChosenSkin() {
  const saved = localStorage.getItem("skin");
  return skinList.includes(saved) ? saved : null;
}
function saveChosenSkin(skin) {
  localStorage.setItem("skin", skin);
}
function loadUnlocked() {
  return Number(localStorage.getItem("unlocked")) || 1;
}
function saveUnlocked(howMany) {
  localStorage.setItem("unlocked", howMany);
}

function isUnlocked(skinNumber, best) {
  return best >= UNLOCK_SCORES[skinNumber];
}

// How many skins a score unlocks
function countUnlocked(best) {
  let count = 0;
  for (let i = 0; i < skinList.length; i++) {
    if (isUnlocked(i, best)) count++;
  }
  return count;
}

// ---------- Screen ----------

// 3 x 2 grid of picture frames
const FRAME_SPOTS = [
  { x: 216, y: 96 },  { x: 572, y: 96 },  { x: 928, y: 96 },
  { x: 216, y: 368 }, { x: 572, y: 368 }, { x: 928, y: 368 },
];
const FRAME_W = 256;
const FRAME_H = 224;

async function loadCustomize() {
  const img = (name) => loadImage("images/menu/" + name + ".png");
  // Start every download at once; the awaits below then just collect them
  ["customizeBackground", "frame", "frameHover", "frameSelected", "frameComingSoon", "lock", "btn_back", "btn_backHover"].forEach(img);
  return {
    background:    await img("customizeBackground"),
    frame:         await img("frame"),
    frameHover:    await img("frameHover"),
    frameSelected: await img("frameSelected"),
    comingSoon:    await img("frameComingSoon"),
    lock:          await img("lock"),
    back: new Button(await img("btn_back"), await img("btn_backHover"), 196, 704),
  };
}

function mouseOverFrame(spot) {
  return mouse.x >= spot.x && mouse.x < spot.x + FRAME_W &&
         mouse.y >= spot.y && mouse.y < spot.y + FRAME_H;
}

// Draws the screen and returns the skin clicked this frame, or null.
function drawCustomize(c, catFrames, best, chosen) {
  let picked = null;
  ctx.drawImage(c.background, 0, 0);

  for (let i = 0; i < FRAME_SPOTS.length; i++) {
    const spot = FRAME_SPOTS[i];

    // Spare frame with no skin yet
    if (i >= skinList.length) {
      ctx.drawImage(c.comingSoon, spot.x, spot.y);
      continue;
    }

    const skin = skinList[i];
    const unlocked = isUnlocked(i, best);
    const hovered = unlocked && mouseOverFrame(spot);

    // Hovered frames lift slightly
    const lift = hovered ? 8 : 0;
    const x = spot.x - lift;
    const y = spot.y - lift;

    let frameImage = c.frame;
    if (skin === chosen) frameImage = c.frameSelected;
    else if (hovered) frameImage = c.frameHover;
    ctx.drawImage(frameImage, x, y);

    const catImage = catFrames[skin].idle[0];
    if (!unlocked) ctx.filter = "brightness(0.25)";   // locked skins show as a silhouette
    ctx.drawImage(catImage, x + 28, y + 72, 200, 120);
    ctx.filter = "none";

    if (!unlocked) {
      ctx.drawImage(c.lock, x + 100, y + 72);
      // Label with the score needed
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
