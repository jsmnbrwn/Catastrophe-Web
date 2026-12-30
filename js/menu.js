// Menu buttons, menu images and the animated cats on the title screen.

class Button {
  constructor(image, hoverImage, x, y) {
    this.image = image;
    this.hoverImage = hoverImage;
    this.x = x;
    this.y = y;
  }

  isHovered() {
    return mouse.x >= this.x && mouse.x < this.x + this.image.width &&
           mouse.y >= this.y && mouse.y < this.y + this.image.height;
  }

  wasClicked() {
    return this.isHovered() && mouse.clicked;
  }

  draw() {
    ctx.drawImage(this.isHovered() ? this.hoverImage : this.image, this.x, this.y);
  }
}

// Menu images are pre-scaled, so they're drawn at their natural size.
async function loadMenu() {
  const img = (name) => loadImage("images/menu/" + name + ".png");
  const levelPics = loadLevelPictures(8);
  const titleCats = loadTitleCats();
  // Start every download at once; the awaits below then just collect them
  ["menuBackground", "bedFront", "menuPlain", "panelHowTo", "panelGameOver", "panelLevelDone", "btn_play", "btn_playHover", "btn_howto", "btn_howtoHover", "btn_customize", "btn_customizeHover", "btn_back", "btn_backHover", "btn_again", "btn_againHover", "btn_menu", "btn_menuHover", "btn_next", "btn_nextHover", "btn_login", "btn_loginHover", "btn_signup", "btn_signupHover", "panelLevels", "btn_levelLocked"].forEach(img);
  return {
    background:    await img("menuBackground"),
    bedFront:      await img("bedFront"),         // drawn over the title cat's paws
    plain:         await img("menuPlain"),
    howToPanel:    await img("panelHowTo"),
    gameOverPanel: await img("panelGameOver"),
    levelDonePanel: await img("panelLevelDone"),
    // Signpost
    play:   new Button(await img("btn_play"),   await img("btn_playHover"),   432, 204),
    howTo:  new Button(await img("btn_howto"),  await img("btn_howtoHover"),   60, 340),
    customize: new Button(await img("btn_customize"), await img("btn_customizeHover"), 432, 476),
    // Food bowls
    back:   new Button(await img("btn_back"),   await img("btn_backHover"),   560, 704),
    again:  new Button(await img("btn_again"),  await img("btn_againHover"),  380, 704),
    toMenu: new Button(await img("btn_menu"),   await img("btn_menuHover"),   740, 704),
    next:   new Button(await img("btn_next"),   await img("btn_nextHover"),   380, 704),
    // Account bowls in the top corners
    login:  new Button(await img("btn_login"),  await img("btn_loginHover"),    60,  24),
    signup: new Button(await img("btn_signup"), await img("btn_signupHover"), 1100,  24),
    // Level select
    levelsTitle: await img("panelLevels"),
    levelLocked: await img("btn_levelLocked"),
    levelPics:   await levelPics,
    cats: await titleCats,
  };
}

// [{ image, hover }, ...] for the LEVEL 1 ... LEVEL n bowls
async function loadLevelPictures(howMany) {
  const list = [];
  for (let n = 1; n <= howMany; n++) {
    list.push(Promise.all([
      loadImage("images/menu/btn_level" + n + ".png"),
      loadImage("images/menu/btn_level" + n + "Hover.png"),
    ]).then(([image, hover]) => ({ image, hover })));
  }
  return Promise.all(list);
}

async function loadTitleCats() {
  const frames = {};
  for (const c of skinList) {
    const [idle, walk, run] = await Promise.all([loadFrames(c, "idle", 20), loadFrames(c, "walk", 6), loadFrames(c, "run", 6)]);
    frames[c] = { idle, walk, run };
  }
  const pick = () => skinList[Math.floor(Math.random() * skinList.length)];
  // Small cats crossing the grass. speed is in px/s, dir 1 = right, -1 = left
  const walkers = [
    { colour: pick(), anim: "walk", speed: 110, dir:  1, offset: 0 },
    { colour: pick(), anim: "run",  speed: 260, dir: -1, offset: 600 },
    { colour: pick(), anim: "walk", speed: 80,  dir: -1, offset: 1200 },
  ];
  return { frames, walkers };
}

// The player's cat in the bed, plus the small cats walking across. Timed by the clock, not frames.
function drawTitleCats(titleCats, colour) {
  const t = performance.now() / 1000;

  const idle = titleCats.frames[colour].idle;
  ctx.drawImage(idle[Math.floor(t * 7) % idle.length], 880, 294, 350, 210);
  ctx.drawImage(menu.bedFront, 840, 396);

  for (const w of titleCats.walkers) {
    const frames = titleCats.frames[w.colour][w.anim];
    let x = (w.offset + t * w.speed) % 1600 - 200;          // wraps from -200 to 1400
    if (w.dir < 0) x = 1200 - x;
    const image = frames[Math.floor(t * (w.anim === "run" ? 14 : 9)) % frames.length];
    if (w.dir < 0) {
      ctx.save(); ctx.scale(-1, 1); ctx.drawImage(image, -x - 200, 730, 200, 120); ctx.restore();
    } else {
      ctx.drawImage(image, x, 730, 200, 120);
    }
  }
}
