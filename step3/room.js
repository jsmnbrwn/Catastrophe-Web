// ======================================================================
// room.js - STEP 3: platforms, smashable props and points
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
    new Platform(await img("platformV"),   128, 196, 4),   // left shelf
    new Platform(await img("platformV"),   948, 188, 4),   // right shelf (empty: see TRY THIS C)
    new Platform(await img("Cupboard1"),   360, 696, 4),
    new Platform(await img("Fridge"),      648, 456, 4),
    new Platform(await img("Stove"),       896, 696, 4),
    new Platform(await img("diningTable"),   40, 732, 4),
  ];

  //        image                  broken image             x    y   scale  sound    points
  const props = [
    new Prop(await img("vase1"),     await img("vase1A"),     148,  24, 4, "crash", 10),    // on the left shelf
    new Prop(await img("Plant5"),    await img("Plant5A"),    384, 476, 4, "crash", 50),    // on the cupboard
    new Prop(await img("turkey"),    await img("turkeyA"),    660, 336, 4, "food",  1000),  // on the fridge
    new Prop(await img("trashcan1"), await img("trashcan1A"), 1184, 740, 4, "metal", 75),   // on the floor
    new Prop(await img("fish1"),     await img("fish1A"),      90, 652, 4, "food",  100),   // on the table
    new Prop(await img("painting6"), await img("painting6A"), 628, 120, 4, "paper", 25),    // above the fridge
    new Prop(await img("painting3"), await img("painting3A"), 1248, 330, 4, "paper", 25),   // on the right wall
    new Prop(await img("Plant5"),  await img("vase1A"),     950,  -25, 4, "crash", 10), 
  ];

  return { platforms, props };   // Python: return kitchenPlat, kitchenObj
}

// ======================================================================
// WIRE-IN: do these in game.js, one at a time, checking it still works
// (F5) after each one. F12 then Console will show any errors.
//
//  0. The new cat pictures are 50x30 pixels (the old ones were 25x15), so
//     right now the cat is twice as big as it should be. Near the top, change
//         const CAT_SCALE = 8;
//     to
//         const CAT_SCALE = 4;
//
//  1. In start(), after the background loads, load the room:
//         const room = await loadKitchen();
//
//  2. Make a score variable next to it:
//         let score = 0;
//     (let, not const, because the score will change)
//
//  3. In gameLoop(), AFTER drawing the background and BEFORE drawing the cat,
//     draw every platform and prop:
//         for (const p of room.platforms) p.draw();
//         for (const p of room.props) p.draw();
//     Order matters: whatever is drawn last ends up on top.
//
//  4. In gameLoop(), straight after cat.update(), let the cat land on
//     platforms and smash props:
      //  landOnPlatforms(cat, room.platforms);
     //   score += smashProps(cat, room.props);
//
//  5. At the end of gameLoop() (before requestAnimationFrame), show the score:
       // ctx.fillStyle = "white";
    //    ctx.font = "50px Arial";
      //  ctx.fillText("Score: " + score, 30, 970);
//
// Now jump onto the cupboard, stand next to something and CLICK to smash it.
// ======================================================================
//
// TRY THIS (once the wire-in works):
//  A. THE TIMER: your NEA gave the player 20 seconds. Show a countdown and
//     stop the cat scoring when it hits 0. (Hint: performance.now() gives
//     the time in milliseconds, like pygame.time.get_ticks().)
//  B. DROP DOWN: in your NEA, pressing S on a platform let the cat drop
//     through it. How could you do that? (Hint: look at "crossedTop".)
//  C. Add a new prop to the kitchen, using a picture from the Props folder.
//     (The shelf on the right is empty!)
// ======================================================================
