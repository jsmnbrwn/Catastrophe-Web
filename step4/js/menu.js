// ======================================================================
// menu.js - buttons, menu pictures and the title-screen cats
// (like your buttonClass.py and the menu part of main.py)
// The mouse itself is in input.js.
// ======================================================================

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
async function loadMenu() {
  const img = (name) => loadImage("images/menu/" + name + ".png");
  return {
    background:    await img("menuBackground"),   // title screen: signpost, logo, cat bed
    bedFront:      await img("bedFront"),         // the front edge of the cat bed, drawn over the cat's paws
    plain:         await img("menuPlain"),        // just paper and grass: draw this behind the panels
    howToPanel:    await img("panelHowTo"),       // 880 x 600 wooden board, draw at 260, 80
    gameOverPanel: await img("panelGameOver"),    // 800 x 480 wooden board, draw at 300, 120
    levelDonePanel: await img("panelLevelDone"),  // the same size and place, for finishing a level (step 7)
    // signs on the post (400 x 112)
    play:   new Button(await img("btn_play"),   await img("btn_playHover"),   432, 204),
    howTo:  new Button(await img("btn_howto"),  await img("btn_howtoHover"),   60, 340),
    customize: new Button(await img("btn_customize"), await img("btn_customizeHover"), 432, 476),
    // food bowls sitting on the grass (280 x 160)
    back:   new Button(await img("btn_back"),   await img("btn_backHover"),   560, 704),
    again:  new Button(await img("btn_again"),  await img("btn_againHover"),  380, 704),
    toMenu: new Button(await img("btn_menu"),   await img("btn_menuHover"),   740, 704),
    next:   new Button(await img("btn_next"),   await img("btn_nextHover"),   380, 704),   // next level (step 7)
    // spare bowls for later (log in / sign up, like your NEA): not used yet
    login:  new Button(await img("btn_login"),  await img("btn_loginHover"), 1080,  40),
    signup: new Button(await img("btn_signup"), await img("btn_signupHover"),1080, 200),
    // the cats for the title screen (see drawTitleCats below)
    cats: await loadTitleCats(),
  };
}

// ---------- the cats on the title screen (like currentAvatarDisplay and menuCat1-4 in your main.py) ----------
async function loadTitleCats() {
  const frames = {};
  for (const c of skinList) {
    frames[c] = { idle: await loadFrames(c, "idle", 20), walk: await loadFrames(c, "walk", 6), run: await loadFrames(c, "run", 6) };
  }
  const pick = () => skinList[Math.floor(Math.random() * skinList.length)];
  // little cats on the grass: random colours, speed in pixels per second, dir 1 = right, -1 = left
  const walkers = [
    { colour: pick(), anim: "walk", speed: 110, dir:  1, offset: 0 },
    { colour: pick(), anim: "run",  speed: 260, dir: -1, offset: 600 },
    { colour: pick(), anim: "walk", speed: 80,  dir: -1, offset: 1200 },
  ];
  return { frames, walkers };
}

// Draws the player's cat big in the cat bed, and the little cats walking along the grass.
// Movement uses the clock (performance.now), so it runs at the same speed on any screen.
// Only call this on the title screen.
function drawTitleCats(titleCats, colour) {
  const t = performance.now() / 1000;                       // seconds since the page opened

  // the big cat, in the player's colour (7 times bigger than the art: 350 x 210)
  const idle = titleCats.frames[colour].idle;
  ctx.drawImage(idle[Math.floor(t * 7) % idle.length], 880, 294, 350, 210);
  ctx.drawImage(menu.bedFront, 840, 396);                   // the front of the bed goes over its paws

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
