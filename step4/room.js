// ======================================================================
// room.js - STEP 4: all four rooms
// ======================================================================
// This file is the web version of objectClass.py + gameStates.py.
// It is loaded BEFORE game.js (see index.html), so game.js can use
// everything defined here.
//
// YOUR JOB THIS STEP: wire it into game.js. Follow the "WIRE-IN" steps
// at the bottom of this file. Everything above them is ready to use.
// ======================================================================

// ----------------------------------------------------------------------
// SOUNDS  (your soundList in gameStates.py)
// Pygame:     crashSound = pygame.mixer.Sound("music/crashSound.wav")
// JavaScript: new Audio("music/crashSound.wav")
// ----------------------------------------------------------------------
const sounds = {
  crash: "music/crashSound.wav",
  food:  "music/foodSound.wav",
  metal: "music/metalSound.wav",
  paper: "music/paperSound.wav",
  book:  "music/bookFallSound.wav",
};
function playSound(name) {
  // A new Audio each time means two smashes close together can both play
  new Audio(sounds[name]).play();
}

// ----------------------------------------------------------------------
// MOUSE CLICK = ATTACK  (your ability() checked MOUSEBUTTONDOWN)
// "attackPressed" is true for ONE frame after a click, then reset.
// ----------------------------------------------------------------------
let attackPressed = false;
window.addEventListener("mousedown", () => { attackPressed = true; });

// ----------------------------------------------------------------------
// PLATFORM  (your objectSolid class)
// ----------------------------------------------------------------------
class Platform {
  constructor(image, x, y, scale) {
    this.image = image;
    this.x = x;
    this.y = y;
    this.w = image.width * scale;
    this.h = image.height * scale;
  }
  draw() {
    ctx.drawImage(this.image, this.x, this.y, this.w, this.h);
  }
}

// ----------------------------------------------------------------------
// PROP  (your objectPoints class: a thing you can smash for points)
// "extends Platform" is inheritance, like class objectPoints(object): in Python.
// ----------------------------------------------------------------------
class Prop extends Platform {
  constructor(image, brokenImage, x, y, scale, sound, value) {
    super(image, x, y, scale);   // super(...) = object.__init__(self, ...) in Python
    this.brokenImage = brokenImage;
    this.sound = sound;
    this.value = value;
    this.broken = false;
  }
  draw() {
    const img = this.broken ? this.brokenImage : this.image;
    // "a ? b : c" means "if a then b else c". Python: b if a else c
    ctx.drawImage(img, this.x, this.y, this.w, this.h);
  }
}

// ----------------------------------------------------------------------
// HITBOX: the part of the 200x120 cat picture that is actually cat.
// The sprite has empty space around it, so we use a smaller box.
// (Your charClass used CAT_WIDTH = 14 and CAT_HEIGHT = 13 for the same reason.)
// ----------------------------------------------------------------------
function catHitbox(cat) {
  return {
    left:   cat.x + 40,
    right:  cat.x + 160,
    top:    cat.y - 100,
    bottom: cat.y,
  };
}

// Do two boxes overlap? Same as pygame's rect.colliderect(...)
function overlaps(box, thing) {
  return box.right > thing.x && box.left < thing.x + thing.w &&
         box.bottom > thing.y && box.top < thing.y + thing.h;
}

// ----------------------------------------------------------------------
// LANDING ON PLATFORMS  (your collisions() method)
// Only lands when FALLING and the feet were ABOVE the platform last frame,
// so the cat can jump up through platforms from underneath.
// ----------------------------------------------------------------------
function landOnPlatforms(cat, platforms) {
  if (cat.y < FLOOR) cat.onGround = false;      // in the air unless we land below
  if (cat.velY < 0) return;                     // going up: don't land
  const box = catHitbox(cat);
  const feetLastFrame = cat.y - cat.velY;       // undo this frame's fall
  for (const p of platforms) {                  // Python: for p in platforms:
    const besideIt = box.right > p.x && box.left < p.x + p.w;
    const crossedTop = feetLastFrame <= p.y && cat.y >= p.y;
    if (besideIt && crossedTop) {
      cat.y = p.y;
      cat.velY = 0;
      cat.onGround = true;
    }
  }
  if (keys["KeyS"] && cat.onGround && cat.y < FLOOR ) { cat.y += 5; cat.onGround = false}
}

// ----------------------------------------------------------------------
// SMASHING PROPS  (your objectPoints.handleEvents)
// Returns how many points were scored this frame.
// ----------------------------------------------------------------------
function smashProps(cat, props) {
  let points = 0;
  if (attackPressed) {
    const box = catHitbox(cat);
    for (const prop of props) {
      if (!prop.broken && overlaps(box, prop)) {
        prop.broken = true;
        playSound(prop.sound);
        points += prop.value;
      }
    }
  }
  attackPressed = false;   // a click only counts once
  return points;
}

// ----------------------------------------------------------------------
// THE KITCHEN  (your objectLoadKitchen() in gameStates.py)
// Everything uses scale 4, so all the pixels on screen are the same size.
// ----------------------------------------------------------------------
async function loadKitchen() {
  const img = (name) => loadImage("Props/" + name + ".png");   // small helper

  //            image                       x    y   scale
  const platforms = [
    new Platform(await img("platformI"),   128, 624, 4),   // left shelf (now the left windowsill)
    new Platform(await img("platformI"),   992, 624, 4),   // right shelf (now the right windowsill) (empty: see TRY THIS C)
    new Platform(await img("Cupboard1"),   360, 696, 4),
    new Platform(await img("Fridge"),      648, 456, 4),
    new Platform(await img("Stove"),       896, 696, 4),
  ];

  //        image                  broken image             x    y   scale  sound    points
  const props = [
    new Prop(await img("vase1"),     await img("vase1A"),     148, 500, 3, "crash", 10),    // on the left shelf
    new Prop(await img("Plant5"),    await img("Plant5A"),    384, 476, 4, "crash", 50),    // on the cupboard
    new Prop(await img("turkey"),    await img("turkeyA"),    675, 366, 3, "food",  1000),  // on the fridge
    new Prop(await img("trashcan1"), await img("trashcan1A"), 50, 740, 4, "metal", 75),   // on the floor
    new Prop(await img("fish1"),     await img("fish1A"),      985, 636, 3, "food",  100),   // on the table
    new Prop(await img("painting6"), await img("painting6A"), 570, 200, 4, "paper", 25),    // above the fridge
  ];

  return { platforms, props };   // Python: return kitchenPlat, kitchenObj
}

// ----------------------------------------------------------------------
// THE LOUNGE, BEDROOM AND BATHROOM  (objectLoadLounge, objectLoadBedroom and
// objectLoadBathroom in gameStates.py). Same points and sounds as your NEA.
// Each room now carries its own name and background too, so a room is:
//     { name, background, platforms, props }
// ----------------------------------------------------------------------
async function loadLounge() {
  const img = (name) => loadImage("Props/" + name + ".png");
  const platforms = [
    new Platform(await img("platformWide"),  100, 624, 4),   // left windowsill
    new Platform(await img("platformWide"),  900, 624, 4),   // right windowsill
    new Platform(await img("dresser1"),      540, 772, 4),   // TV cabinet, in the middle
  ];
  const props = [
    new Prop(await img("Sofa1"),     await img("Sofa1A"),       72, 708, 4, "book",  100),
    new Prop(await img("Plant1"),    await img("Plant1A"),     900, 670, 4, "metal", 25),   // left sill
    new Prop(await img("TV1"),       await img("TV1A"),        572, 580, 4, "crash", 100),  // on the cabinet
    new Prop(await img("vase1"),     await img("vase1A"),      100, 540, 3, "crash", 25),   // left sill
    new Prop(await img("vase2"),     await img("vase2A"),     1124, 488, 3.5, "crash", 25),   // right sill
    new Prop(await img("painting2"), await img("painting2A"),  604, 384, 4, "paper", 50),   // between the windows
  ];
  return { name: "Lounge", background: await loadImage("images/loungeBackground.png"), platforms, props };
}

async function loadBedroom() {
  const img = (name) => loadImage("Props/" + name + ".png");
  const platforms = [
    new Platform(await img("platformWide"), 108, 448, 4),   // left windowsill
    new Platform(await img("platformWide"), 892, 448, 4),   // right windowsill
    new Platform(await img("Bed"),          500, 772, 4),
    new Platform(await img("Dresser2"),    1040, 732, 4),
  ];
  const props = [
    new Prop(await img("Plant2"),         await img("Plant2A"),         1012, 272, 4, "metal", 25),   // right sill
    new Prop(await img("Plant4"),         await img("Plant4A"),          120, 224, 4, "metal", 25),   // left sill
    new Prop(await img("Globe"),          await img("GlobeA"),           344, 272, 4, "metal", 50),   // left sill
    new Prop(await img("Dresser2Mirror"), await img("Dresser2MirrorA"), 1100, 492, 4, "crash", 75),   // on the dresser
    new Prop(await img("bag1"),           await img("bag1A"),            860, 788, 4, "paper", 50),
    new Prop(await img("Bookcase1"),      await img("Bookcase1A"),        20, 492, 4, "book",  100),
    new Prop(await img("painting4"),      await img("painting4A"),       620, 224, 4, "paper", 50),   // between the windows
  ];
  return { name: "Bedroom", background: await loadImage("images/bedroomBackground.png"), platforms, props };
}

async function loadBathroom() {
  const img = (name) => loadImage("Props/" + name + ".png");
  const platforms = [
    new Platform(await img("Sink"),           612, 692, 4),   // in the middle
    new Platform(await img("platformVDark"),  168, 480, 4),   // left windowsill
    new Platform(await img("platformVDark"),  952, 480, 4),   // right windowsill
    new Platform(await img("Bathtub"),        900, 756, 4),
  ];
  const props = [
    new Prop(await img("mirror"),    await img("mirrorA"),     620, 464, 4, "crash", 50),   // above the sink
    new Prop(await img("painting5"), await img("painting5A"),  620, 272, 4, "paper", 25),   // between the windows
    new Prop(await img("box"),       await img("boxA"),        228, 430, 2, "book",  75),   // tissues on the left sill
    new Prop(await img("Toilet"),    await img("ToiletA"),      20, 708, 4, "metal", 25),
    new Prop(await img("clothhang"), await img("clothhangA"),  820, 528, 4, "book",  100),  // towel
    new Prop(await img("piggybank"), await img("piggybankA"), 1020, 368, 4, "crash", 500),  // right sill: worth jumping for!
  ];
  return { name: "Bathroom", background: await loadImage("images/bathroomBackground.png"), platforms, props };
}

// All four rooms in order, like your backgroundList in gameStates.py.
// Your loadKitchen() above is used as it is; this just adds its name and background.
async function loadAllRooms() {
  const kitchen = await loadKitchen();
  kitchen.name = "Kitchen";
  kitchen.background = await loadImage("images/kitchenBackground.png");
  return [kitchen, await loadLounge(), await loadBedroom(), await loadBathroom()];
}

// ======================================================================
// STEP 4 WIRE-IN: walk between the rooms. Do these in game.js, one at a time,
// pressing F5 after each one. F12 then Console shows any errors.

//
// TRY THIS (once you can walk round all four rooms):
//  A. A fade when you change rooms: draw a black rectangle over everything
//     (ctx.fillRect) with ctx.globalAlpha set between 0 and 1, and make it
//     fade out over about half a second. (Set globalAlpha back to 1 after!)
//  B. Your restart (R) already resets the score, because start() makes a new
//     score of 0. Does it also bring back all the smashed things? Why?
//  C. Show how many things are left to smash in this room.
//     (Hint: room.props.filter(p => !p.broken).length)
// ======================================================================
