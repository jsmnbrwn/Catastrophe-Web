// ======================================================================
// STEP 5: menu.js  - buttons and the mouse (like your buttonClass.py)
// Loaded BEFORE game.js (see index.html). It doesn't do anything on its own:
// you wire it into gameLoop yourself, using HOW-TO-STEP5.md.
// ======================================================================

// ---------- the mouse ----------
// The canvas is 1400 x 1000 inside, but the browser can show it smaller or bigger
// on screen. So we convert the mouse position from "screen pixels" to "canvas pixels".
// Pygame did this for you with pygame.mouse.get_pos().
const mouse = { x: 0, y: 0, clicked: false };
const menuCanvas = document.getElementById("game");

menuCanvas.addEventListener("mousemove", (event) => {
  const rect = menuCanvas.getBoundingClientRect();              // where the canvas is on screen, and how big
  mouse.x = (event.clientX - rect.left) * menuCanvas.width / rect.width;
  mouse.y = (event.clientY - rect.top) * menuCanvas.height / rect.height;
});
menuCanvas.addEventListener("mousedown", () => { mouse.clicked = true; });

// Call this at the very END of gameLoop, so a click only counts for one frame
// (the same idea as attackPressed = false in room.js).
function endMouseFrame() {
  mouse.clicked = false;
}

// ---------- the Button class ----------
// Your buttonClass.py had x, y, an image and a check for the mouse. Same here.
class Button {
  constructor(image, hoverImage, x, y) {
    this.image = image;            // normal picture
    this.hoverImage = hoverImage;  // lighter picture when the mouse is over it
    this.x = x;
    this.y = y;
  }

  // Is the mouse inside the button's rectangle?
  isHovered() {
    return mouse.x >= this.x && mouse.x < this.x + this.image.width &&
           mouse.y >= this.y && mouse.y < this.y + this.image.height;
  }

  // True for the one frame the button is clicked.
  wasClicked() {
    return this.isHovered() && mouse.clicked;
  }

  draw() {
    ctx.drawImage(this.isHovered() ? this.hoverImage : this.image, this.x, this.y);
  }
}

// ---------- loading the menu pictures ----------
// Same style as your NEA menu: a signpost for the main choices and food bowls for the small buttons.
// The pictures are already the right size (4x), so they're drawn without scaling.
// Each hover picture is the same size as the normal one, with the sign or bowl a bit lighter and bigger.
async function loadMenu() {
  const img = (name) => loadImage("images/menu/" + name + ".png");
  return {
    background:    await img("menuBackground"),   // title screen: signpost (Customize + Leaderboard are greyed "coming soon"), logo, cushion
    plain:         await img("menuPlain"),        // same paper and grass, no signpost: draw this behind the panels
    howToPanel:    await img("panelHowTo"),       // 880 x 600 wooden board, draw at 260, 80
    gameOverPanel: await img("panelGameOver"),    // 800 x 480 wooden board, draw at 300, 120 (write the score on it)
    // signs on the post (400 x 112)
    play:   new Button(await img("btn_play"),   await img("btn_playHover"),   432, 184),
    howTo:  new Button(await img("btn_howto"),  await img("btn_howtoHover"),   60, 320),
    // food bowls sitting on the grass (280 x 160)
    back:   new Button(await img("btn_back"),   await img("btn_backHover"),   560, 704),
    again:  new Button(await img("btn_again"),  await img("btn_againHover"),  380, 704),
    toMenu: new Button(await img("btn_menu"),   await img("btn_menuHover"),   740, 704),
    // spare bowls for later (log in / sign up, like your NEA): not used yet
    login:  new Button(await img("btn_login"),  await img("btn_loginHover"), 1080,  40),
    signup: new Button(await img("btn_signup"), await img("btn_signupHover"),1080, 200),
    // the cats for the title screen (see drawTitleCats below)
    cats: await loadTitleCats(),
  };
}
// ---------- the cats on the title screen (like currentAvatarDisplay and menuCat1-4 in your main.py) ----------
const TITLE_SKINS = ["White", "Calico", "Gray", "Tortoise", "Black"];

async function loadTitleCats() {
  const frames = {};
  for (const c of TITLE_SKINS) {
    frames[c] = { idle: await loadFrames(c, "idle", 20), walk: await loadFrames(c, "walk", 6), run: await loadFrames(c, "run", 6) };
  }
  const pick = () => TITLE_SKINS[Math.floor(Math.random() * TITLE_SKINS.length)];
  // little cats on the grass: random colours, speed in pixels per second, dir 1 = right, -1 = left
  const walkers = [
    { colour: pick(), anim: "walk", speed: 110, dir:  1, offset: 0 },
    { colour: pick(), anim: "run",  speed: 260, dir: -1, offset: 600 },
    { colour: pick(), anim: "walk", speed: 80,  dir: -1, offset: 1200 },
  ];
  return { frames, walkers };
}

// Draws the player's cat big on the cushion, and the little cats walking along the grass.
// Movement uses the clock (performance.now), so it runs at the same speed on any screen.
// Only call this on the title screen.
function drawTitleCats(titleCats, colour) {
  const t = performance.now() / 1000;                       // seconds since the page opened

  // the big cat, in the player's colour (7 times bigger than the art: 350 x 210)
  const idle = titleCats.frames[colour].idle;
  ctx.drawImage(idle[Math.floor(t * 7) % idle.length], 880, 294, 350, 210);

  // the little cats, wrapping round when they go off the edge
  for (const w of titleCats.walkers) {
    const frames = titleCats.frames[w.colour][w.anim];
    let x = (w.offset + t * w.speed) % 1600 - 200;          // goes from -200 to 1400, then starts again
    if (w.dir < 0) x = 1200 - x;                             // same, but right to left
    const image = frames[Math.floor(t * (w.anim === "run" ? 14 : 9)) % frames.length];
    if (w.dir < 0) {                                         // facing left: mirror it, like Cat.draw()
      ctx.save(); ctx.scale(-1, 1); ctx.drawImage(image, -x - 200, 730, 200, 120); ctx.restore();
    } else {
      ctx.drawImage(image, x, 730, 200, 120);
    }
  }
}