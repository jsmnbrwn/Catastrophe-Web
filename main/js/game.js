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
let human;     // the human player (human.js)

// ---------- things that change while you play ----------
let state = "menu";
let score = 0;
let roomIndex = 0;          // 0 kitchen, 1 lounge, 2 bedroom, 3 bathroom
let fade = 0;               // 1 = black screen, 0 = no fade
let gameStartTime = 0;      // when Play was clicked, for the timer
let lastTime = 0;           // for the fixed timestep (see playingScreen)
let leftover = 0;
let bestScore = loadBestScore();   // saved in the browser (see customize.js)
let unlocked = loadUnlocked();          // how many levels are open (1 = only level 1)
let levelButtons = []; 
let newBest = false;               // did the last game beat it?
let newSkin = false;               // did the last game unlock a skin?
let comingSoonTime = -9999;
let caught = false; 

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
  attackPressed = false;     
  human.reset();   
  caught = false;           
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
  menu.login.draw();
  menu.signup.draw();

  if (menu.login.wasClicked() || menu.signup.wasClicked()) comingSoonTime = performance.now();
  if (performance.now() - comingSoonTime < 2000) { drawText("Coming soon!", 700, 460, "black", "center", 120); }

  if (menu.play.wasClicked()) { state = "levels"; }
  if (menu.howTo.wasClicked()) { state = "howto"; }
  if (menu.customize.wasClicked()) { state = "customize"; }
}

function howToScreen() {
  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.howToPanel, 260, 80);
  menu.back.draw();

  if (menu.back.wasClicked() || keys["Escape"]) { state = "menu"; }
}

function levelsScreen() {
  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.levelsTitle, 300, 40);
  menu.back.draw();

  for (let i = 0; i < levelButtons.length; i++) {
    const button = levelButtons[i];
    if (i < unlocked) {                         // is this level open?
      button.draw();
      if (button.wasClicked()) startLevel(i);
    } else {
      ctx.drawImage(menu.levelLocked, button.x, button.y);   // locked: grey bowl, and no clicking
    }
  }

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
  if (timeLeft <= 20 && !human.active) human.arrive(cat);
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

  if (score >= levels[levelIndex].target) {
  if (levelIndex + 2 > unlocked) {         // only ever goes up, so replaying level 1 can't lock level 2 again
    unlocked = levelIndex + 2;
    saveUnlocked(unlocked);
  }
  state = "leveldone";
  } else state = "gameover";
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
  if (menu.toMenu.wasClicked()) { state = "menu"; }
}

function levelDoneScreen() {
  const lastLevel = levelIndex === levels.length - 1;    // true on the final level

  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.levelDonePanel, 300, 120);
  drawText(score, 700, 440, "black", "center");
  menu.toMenu.draw();

  if (lastLevel) drawText("You finished every level!", 700, 520, "#e8707a", "center", 30);
  else {
    menu.next.draw();
    if (menu.next.wasClicked()) startLevel(levelIndex + 1);         // the level after this one
  }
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

  if (human.active) {
    const catMiddle = cat.x + 100;
    if (human.middle() < catMiddle - 5) {human.facingLeft = false; human.x += HUMAN_SPEED; }
    else if (human.middle() > catMiddle + 5) {human.facingLeft = true; human.x -= HUMAN_SPEED; }
  }

  if (human.active && overlaps(cat.hitbox(), human.hitbox()) && state === "playing") {
    caught = true;
    endGame();
  }

}

// Walk off the right edge -> next room. Off the left edge -> previous room.
// After the bathroom it goes back round to the kitchen, and the other way too.
function changeRoomAtEdges() {
  if (cat.x > 1280) {
    roomIndex++;
    if (roomIndex >= rooms.length) roomIndex = 0;
    cat.x = -60;
    fade = 1;
    if (human.active) {human.enterRoom(true);}  
  }
  else if (cat.x < -80) {
    roomIndex--;
    if (roomIndex < 0) roomIndex = rooms.length - 1;
    cat.x = 1260;
    fade = 1;
    if (human.active) {human.enterRoom(false);}  
  }

 
}

function drawGame(timeLeft) {
  const room = rooms[roomIndex];
  ctx.drawImage(room.background, 0, 0);            // bottom layer
  for (const p of room.platforms) p.draw();
  for (const p of room.props) p.draw();
  cat.draw();
  if (human.active) human.draw(cat);
  drawText("Score: " + score + " / " + levels[levelIndex].target, 30, 970, "white");
  drawText("Time: " + timeLeft, 70, 50, "black", "right");

  const barW = 500;                                 // width when full
  ctx.fillStyle = "white";
  ctx.fillRect(870, 20, barW, 30);                 // empty bar
  ctx.fillStyle = "black";
  ctx.fillRect(870, 20, barW * cat.stamina / 100, 30); // full part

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
  else if (state === "leveldone") levelDoneScreen();
  else if (state === "levels") levelsScreen();
  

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
  for (let i = 0; i < levels.length; i++) {
  const x = 80 + (i % 4) * 320;              // % gives the remainder: 0,1,2,3, then 0,1,2,3 again
  const y = 260 + Math.floor(i / 4) * 200;   // the second row is 200 lower
  const pic = menu.levelPics[i];
  levelButtons.push(new Button(pic.image, pic.hover, x, y));
  }
  customize = await loadCustomize();
  for (const skin of skinList) catAnimations[skin] = await loadCatAnimations(skin);

  colour = loadChosenSkin();                                          // the skin you picked last time
  if (colour === null) {
    colour = skinList[Math.floor(Math.random() * skinList.length)];   // never picked one: a random skin
  }
  cat = new Cat(600, catAnimations[colour]);                          // Python: cat = catChar(600, ...)
  human = new Human(await loadHumanAnimations()); // Assuming a Human class exists

  requestAnimationFrame(gameLoop);                                  // the first frame
}

start();
