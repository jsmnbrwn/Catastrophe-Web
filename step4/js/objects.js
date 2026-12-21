// ======================================================================
// objects.js - platforms, props, and what happens when the cat touches them
// (your objectSolid and objectPoints classes in objectClass.py)
// ======================================================================

// ---------- sounds (your soundList in gameStates.py) ----------
// Pygame:     crashSound = pygame.mixer.Sound("music/crashSound.wav")
// JavaScript: new Audio("music/crashSound.wav")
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

// ---------- PLATFORM (your objectSolid class): something the cat can stand on ----------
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

// ---------- PROP (your objectPoints class): a thing you can smash for points ----------
// "extends Platform" is inheritance, like class objectPoints(object): in Python.
class Prop extends Platform {
  constructor(image, brokenImage, x, y, scale, sound, value, type = "smash") {
    super(image, x, y, scale);   // super(...) = object.__init__(self, ...) in Python
    this.brokenImage = brokenImage;
    this.sound = sound;
    this.value = value;
    this.type = type;
    this.broken = false;
    this.startX = x;
    this.startY = y;   // remember where it started, so we can reset it
    this.scale = scale;
    this.reset();
  }
  draw() {
    // "a ? b : c" means "if a then b else c". Python: b if a else c
    const img = this.broken ? this.brokenImage : this.image;
    ctx.drawImage(img, this.x, this.y, this.w, this.h);
  }
  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.w = this.image.width * this.scale;
    this.h = this.image.height * this.scale;
    this.broken = false;
    this.falling = false;   // has it started to fall?
    this.velY = 0;          // falling speed, like the cat's
    this.angle = 0;         // how far it's leaning, in degrees
}
}

// Do two boxes overlap? Same as pygame's rect.colliderect(...)
function overlaps(box, thing) {
  return box.right > thing.x && box.left < thing.x + thing.w &&
         box.bottom > thing.y && box.top < thing.y + thing.h;
}

// ---------- LANDING ON PLATFORMS (your collisions() method) ----------
// Only lands when FALLING and the feet were ABOVE the platform last step,
// so the cat can jump up through platforms from underneath.
function landOnPlatforms(cat, platforms) {
  if (cat.y < FLOOR) cat.onGround = false;      // in the air unless we land below
  if (cat.velY < 0) return;                     // going up: don't land
  const box = cat.hitbox();
  const feetLastStep = cat.y - cat.velY;        // undo this step's fall
  for (const p of platforms) {                  // Python: for p in platforms:
    const besideIt = box.right > p.x && box.left < p.x + p.w;
    const crossedTop = feetLastStep <= p.y && cat.y >= p.y;
    if (besideIt && crossedTop) {
      cat.y = p.y;
      cat.velY = 0;
      cat.onGround = true;
    }
  }
  // S drops down through the shelf you're standing on
  if (keys["KeyS"] && cat.onGround && cat.y < FLOOR) { cat.y += 5; cat.onGround = false; }
}

// ---------- SMASHING PROPS (your objectPoints.handleEvents) ----------
// Returns how many points were scored this step.
function smashProps(cat, props) {
  let points = 0;
  if (attackPressed) {
    const box = cat.hitbox();
    for (const prop of props) {
      if (!prop.broken && overlaps(box, prop)  && prop.type === "smash") {
        prop.broken = true;
        playSound(prop.sound);
        points += prop.value;
      }
    }
  }
  attackPressed = false;   // a click only counts once
  return points;
}
