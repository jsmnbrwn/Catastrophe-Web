// ======================================================================
// game.js - the game itself: the screens and the game loop  (your main.py)
// Loaded last, so it can use everything from the other files.
//
// The game is always on one of five screens, stored in "state":
//   "menu"     -> title screen        (menuScreen)
//   "howto"    -> how to play         (howToScreen)
//   "customize"-> choose your cat     (customizeScreen)
//   "playing"  -> the game            (playingScreen)
//   "gameover" -> time's up           (gameOverScreen)
// ======================================================================

// ---------- things that are loaded once, in start() ----------
let rooms;     // the four rooms (rooms.js)
let levels;            // every level (levels.js)
let levelIndex = 0;  
let menu;      // the menu pictures and buttons (menu.js)
let customize; // the customize screen pictures (customize.js)
let catAnimations = {};   // every colour's animations, so you can swap skins straight away
let colour;    // which skin you're using
let cat;       // the player (cat.js)

// ---------- things that change while you play ----------
let state = "menu";
let score = 0;
let roomIndex = 0;          // 0 kitchen, 1 lounge, 2 bedroom, 3 bathroom
let fade = 0;               // 1 = black screen, 0 = no fade
let gameStartTime = 0;      // when Play was clicked, for the timer
let lastTime = 0;           // for the fixed timestep (see playingScreen)
let leftover = 0;
let bestScore = loadBestScore();   // saved in the browser (see customize.js)
let newBest = false;               // did the last game beat it?
let newSkin = false;               // did the last game unlock a skin?

// Everything back to how it is at the start of a game
function resetGame() {
  cat.reset(600);
  fixAllProps(rooms);
  score = 0;
  roomIndex = 0;
  fade = 0;
  gameStartTime = performance.now();
  lastTime = performance.now();
  leftover = 0;
  attackPressed = false;     // so the click on Play doesn't make the cat swipe
}

function startLevel(number) {
  levelIndex = number;
  rooms = levels[levelIndex].rooms;    // swap in this level's rooms
  resetGame();
  state = "playing";                       // which screen is the game on?
}

// ----------------------------------------------------------------------
// THE SCREENS
// Each one draws itself, then checks its buttons.
// ----------------------------------------------------------------------
function menuScreen() {
  ctx.drawImage(menu.background, 0, 0);
  drawTitleCats(menu.cats, colour);
  menu.play.draw();
  menu.howTo.draw();
  menu.customize.draw();

  if (menu.play.wasClicked()) { startLevel(0); }
  if (menu.howTo.wasClicked()) { state = "howto"; }
  if (menu.customize.wasClicked()) { state = "customize"; }
}

function howToScreen() {
  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.howToPanel, 260, 80);
  menu.back.draw();

  if (menu.back.wasClicked() || keys["Escape"]) { state = "menu"; }
}

function customizeScreen() {
  const picked = drawCustomize(customize, menu.cats.frames, bestScore, colour);
  if (picked) {
    colour = picked;
    cat.animations = catAnimations[colour];   // the cat in the game changes too
    saveChosenSkin(colour);
  }

  if (customize.back.wasClicked() || keys["Escape"]) { state = "menu"; }
}

function playingScreen(now) {
  leftover += now - lastTime;
  lastTime = now;
  if (leftover > 250) leftover = 250; 
  while (leftover >= STEP) {
    updateGame();
    leftover -= STEP;
  };

  // --- the timer ---
  const timeLeft = levels[levelIndex].time - Math.floor((performance.now() - gameStartTime) / 1000);
  drawGame(timeLeft)
  if (timeLeft <= 0) { endGame(); }
}

// Time's up: check for a new best score, then go to the game over screen.
function endGame() {
  newBest = score > bestScore;
  newSkin = countUnlocked(score) > countUnlocked(bestScore);
  if (newBest) {
    bestScore = score;
    saveBestScore(bestScore);
  }
  if (score >= levels[levelIndex].target) state = "leveldone";
  else state = "gameover";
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

  if (menu.again.wasClicked()) { resetGame(); state = "playing"; }
  if (menu.toMenu.wasClicked()) { state = "menu"; }
}

// ----------------------------------------------------------------------
// THE GAME ITSELF (used by playingScreen)
// ----------------------------------------------------------------------

// One step of the game: move, change room, land, smash, fade.
function updateGame() {
  if (fade <= 0.9) cat.update();          // the cat can't move until the fade is nearly gone
  changeRoomAtEdges();
  landOnPlatforms(cat, rooms[roomIndex].platforms);
  score += smashProps(cat, rooms[roomIndex].props);
  score += pushProps(cat, rooms[roomIndex].props, rooms[roomIndex].platforms);
  if (fade > 0) fade -= 0.008;
}

// Walk off the right edge -> next room. Off the left edge -> previous room.
// After the bathroom it goes back round to the kitchen, and the other way too.
function changeRoomAtEdges() {
  if (cat.x > 1280) {
    roomIndex++;
    if (roomIndex >= rooms.length) roomIndex = 0;
    cat.x = -60;
    fade = 1;
  }
  else if (cat.x < -80) {
    roomIndex--;
    if (roomIndex < 0) roomIndex = rooms.length - 1;
    cat.x = 1260;
    fade = 1;
  }
}

function drawGame(timeLeft) {
  const room = rooms[roomIndex];
  ctx.drawImage(room.background, 0, 0);            // bottom layer
  for (const p of room.platforms) p.draw();
  for (const p of room.props) p.draw();
  cat.draw();
  drawText("Score: " + score + " / " + levels[levelIndex].target, 30, 970, "white");
  drawText("Time: " + timeLeft, 70, 50, "white", "right");
  drawText(levels[levelIndex].name, 1370, 970, "white", "right");

  if (fade > 0) {                                  // top layer: the black fade
    ctx.globalAlpha = fade;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
  }
}

// Writes text. align is "left" unless you say "center". size is 50 unless you give one.
function drawText(text, x, y, colour, align = "left", size = 50) {
  ctx.fillStyle = colour;
  ctx.font = size + "px Arial";
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.textAlign = "left";
}

// ----------------------------------------------------------------------
// THE GAME LOOP  (your "while run:" loop)
// ----------------------------------------------------------------------
function gameLoop(now) {
  if (state === "menu") menuScreen();
  else if (state === "howto") howToScreen();
  else if (state === "customize") customizeScreen();
  else if (state === "playing") playingScreen(now);
  else if (state === "gameover") gameOverScreen();

  endMouseFrame();                    // a click only counts for one frame
  requestAnimationFrame(gameLoop);    // "run me again next frame"
}

// ----------------------------------------------------------------------
// START: load everything, then start the loop
// ----------------------------------------------------------------------
async function start() {
  levels = await loadLevels();
rooms = levels[levelIndex].rooms;
  menu = await loadMenu();
  customize = await loadCustomize();
  for (const skin of skinList) catAnimations[skin] = await loadCatAnimations(skin);

  colour = loadChosenSkin();                                          // the skin you picked last time
  if (colour === null) {
    colour = skinList[Math.floor(Math.random() * skinList.length)];   // never picked one: a random skin
  }
  cat = new Cat(600, catAnimations[colour]);                          // Python: cat = catChar(600, ...)
  requestAnimationFrame(gameLoop);                                  // the first frame
}

start();
