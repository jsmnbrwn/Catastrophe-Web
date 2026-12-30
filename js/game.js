// Screens, the main game loop and start-up. Loaded last.
//
// state is one of: "menu", "howto", "customize", "levels", "playing", "gameover", "leveldone"

// Loaded once in start()
let levels;
let rooms;                  // the current level's rooms
let menu;
let customize;
let catAnimations = {};     // every skin, so the skin can change instantly
let colour;                 // the chosen skin
let cat;
let human;
let levelButtons = [];

// Game state
let state = "menu";
let levelIndex = 0;
let roomIndex = 0;
let score = 0;
let fade = 0;               // 1 = black, 0 = clear
let gameStartTime = 0;
let lastTime = 0;
let leftover = 0;           // unused time for the fixed timestep
let bestScore = loadBestScore();
let unlocked = loadUnlocked();   // how many levels can be played
let newBest = false;
let newSkin = false;
let caught = false;
let comingSoonTime = -9999;

function resetGame() {
  cat.reset(600);
  human.reset();
  fixAllProps(rooms);
  score = 0;
  roomIndex = 0;
  fade = 0;
  gameStartTime = performance.now();
  lastTime = performance.now();
  leftover = 0;
  attackPressed = false;
  caught = false;
}

function startLevel(number) {
  levelIndex = number;
  rooms = levels[levelIndex].rooms;
  resetGame();
  state = "playing";
}

// ---------- Screens ----------

function menuScreen() {
  ctx.drawImage(menu.background, 0, 0);
  drawTitleCats(menu.cats, colour);
  menu.play.draw();
  menu.howTo.draw();
  menu.customize.draw();
  menu.login.draw();
  menu.signup.draw();

  if (menu.login.wasClicked() || menu.signup.wasClicked()) comingSoonTime = performance.now();
  if (performance.now() - comingSoonTime < 2000) drawText("Coming soon!", 700, 460, "black", "center", 120);

  if (menu.play.wasClicked()) state = "levels";
  if (menu.howTo.wasClicked()) state = "howto";
  if (menu.customize.wasClicked()) state = "customize";
}

function howToScreen() {
  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.howToPanel, 260, 80);
  menu.back.draw();

  if (menu.back.wasClicked() || keys["Escape"]) state = "menu";
}

function levelsScreen() {
  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.levelsTitle, 300, 40);
  menu.back.draw();

  for (let i = 0; i < levelButtons.length; i++) {
    const button = levelButtons[i];
    if (i < unlocked) {
      button.draw();
      if (button.wasClicked()) startLevel(i);
    } else {
      ctx.drawImage(menu.levelLocked, button.x, button.y);
    }
  }

  if (menu.back.wasClicked() || keys["Escape"]) state = "menu";
}

function customizeScreen() {
  const picked = drawCustomize(customize, menu.cats.frames, bestScore, colour);
  if (picked) {
    colour = picked;
    cat.animations = catAnimations[colour];
    saveChosenSkin(colour);
  }

  if (customize.back.wasClicked() || keys["Escape"]) state = "menu";
}

function playingScreen(now) {
  // Fixed timestep: the game runs at the same speed on any refresh rate
  leftover += now - lastTime;
  lastTime = now;
  if (leftover > 250) leftover = 250;
  while (leftover >= STEP) {
    updateGame();
    leftover -= STEP;
  }

  const timeLeft = levels[levelIndex].time - Math.floor((performance.now() - gameStartTime) / 1000);
  if (timeLeft <= 20 && !human.active) human.arrive(cat);
  drawGame(timeLeft);
  if (timeLeft <= 0) endGame();
}

function endGame() {
  newBest = score > bestScore;
  newSkin = countUnlocked(score) > countUnlocked(bestScore);
  if (newBest) {
    bestScore = score;
    saveBestScore(bestScore);
  }

  if (score >= levels[levelIndex].target) {
    if (levelIndex + 2 > unlocked) {     // never re-lock a level
      unlocked = levelIndex + 2;
      saveUnlocked(unlocked);
    }
    state = "leveldone";
  } else {
    state = "gameover";
  }
}

function gameOverScreen() {
  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.gameOverPanel, 300, 120);
  menu.again.draw();
  menu.toMenu.draw();
  drawText(score, 700, 440, "black", "center");
  if (newSkin) drawText("New best! You unlocked a new cat!", 700, 520, "#e8707a", "center", 30);
  else if (newBest) drawText("New best!", 700, 520, "#e8707a", "center", 30);
  else drawText("Best: " + bestScore, 700, 520, "#6e4a64", "center", 30);
  if (caught) drawText("The human caught you!", 700, 650, "#3b2438", "center", 36);

  if (menu.again.wasClicked()) { resetGame(); state = "playing"; }
  if (menu.toMenu.wasClicked()) state = "menu";
}

function levelDoneScreen() {
  const lastLevel = levelIndex === levels.length - 1;

  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.levelDonePanel, 300, 120);
  drawText(score, 700, 440, "black", "center");
  menu.toMenu.draw();

  if (lastLevel) {
    drawText("You finished every level!", 700, 520, "#e8707a", "center", 30);
  } else {
    menu.next.draw();
    if (menu.next.wasClicked()) startLevel(levelIndex + 1);
  }
  if (menu.toMenu.wasClicked()) state = "menu";
}

// ---------- Gameplay ----------

function updateGame() {
  if (fade <= 0.9) cat.update();     // frozen during most of the room fade
  changeRoomAtEdges();
  landOnPlatforms(cat, rooms[roomIndex].platforms);
  score += smashProps(cat, rooms[roomIndex].props);
  score += pushProps(cat, rooms[roomIndex].props, rooms[roomIndex].platforms);
  if (fade > 0) fade -= 0.008;

  if (human.active) {
    human.chase(cat);
    if (overlaps(cat.hitbox(), human.hitbox()) && state === "playing") {
      caught = true;
      endGame();
    }
  }
}

// Walking off either edge moves to the next or previous room, wrapping around.
function changeRoomAtEdges() {
  if (cat.x > 1280) {
    roomIndex = (roomIndex + 1) % rooms.length;
    cat.x = -60;
    fade = 1;
    if (human.active) human.enterRoom(true);
  } else if (cat.x < -80) {
    roomIndex = (roomIndex - 1 + rooms.length) % rooms.length;
    cat.x = 1260;
    fade = 1;
    if (human.active) human.enterRoom(false);
  }
}

function drawGame(timeLeft) {
  const room = rooms[roomIndex];
  ctx.drawImage(room.background, 0, 0);
  for (const p of room.platforms) p.draw();
  for (const p of room.props) p.draw();
  cat.draw();
  if (human.active) human.draw(cat);

  drawText("Score: " + score + " / " + levels[levelIndex].target, 30, 970, "white");
  drawText("Time: " + timeLeft, 70, 50, "black", "right");

  // Stamina bar
  const barW = 500;
  ctx.fillStyle = "white";
  ctx.fillRect(870, 20, barW, 30);
  ctx.fillStyle = "black";
  ctx.fillRect(870, 20, barW * cat.stamina / 100, 30);

  if (fade > 0) {
    ctx.globalAlpha = fade;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
  }
}

function drawText(text, x, y, colour, align = "left", size = 50) {
  ctx.fillStyle = colour;
  ctx.font = size + "px Arial";
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.textAlign = "left";
}

// ---------- Main loop ----------

function gameLoop(now) {
  if (state === "menu") menuScreen();
  else if (state === "howto") howToScreen();
  else if (state === "customize") customizeScreen();
  else if (state === "levels") levelsScreen();
  else if (state === "playing") playingScreen(now);
  else if (state === "gameover") gameOverScreen();
  else if (state === "leveldone") levelDoneScreen();

  endMouseFrame();
  requestAnimationFrame(gameLoop);
}

async function start() {
  online.connect();     // runs in the background, so the game doesn't wait for the network

  // Everything downloads at the same time, behind the loading screen
  let skins;
  [levels, menu, customize, human, skins] = await showLoadingScreen(Promise.all([
    loadLevels(), loadMenu(), loadCustomize(),
    loadHumanAnimations().then((animations) => new Human(animations)),
    Promise.all(skinList.map(loadCatAnimations)),
  ]));
  skinList.forEach((skin, i) => { catAnimations[skin] = skins[i]; });

  rooms = levels[levelIndex].rooms;

  // Level buttons: 4 per row
  for (let i = 0; i < levels.length; i++) {
    const x = 80 + (i % 4) * 320;
    const y = 260 + Math.floor(i / 4) * 200;
    const pic = menu.levelPics[i];
    levelButtons.push(new Button(pic.image, pic.hover, x, y));
  }

  colour = loadChosenSkin() || "White";     // new players start as the white cat
  cat = new Cat(600, catAnimations[colour]);

  requestAnimationFrame(gameLoop);
}

start();
