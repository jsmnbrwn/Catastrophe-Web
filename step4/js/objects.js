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
  constructor(image, brokenImage, x, y, scale, sound, value, type = "smash", weight = 1) {
    super(image, x, y, scale);   // super(...) = object.__init__(self, ...) in Python
    this.brokenImage = brokenImage;
    this.sound = sound;
    this.value = value;
    this.type = type;
    this.broken = false;
    this.startX = x;
    this.startY = y;   // remember where it started, so we can reset it
    this.scale = scale;
    this.weight = weight;
    this.reset();
  }
  draw() {
    if (this.angle !== 0 && !this.broken) {
      drawTilted(this);
      return;          // already drawn, so stop here
    }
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

function updateShelfProp(cat, prop, platforms) {
  if (prop.falling) {
    prop.velY += 0.3;            // gravity: use the same number as the cat
    prop.y += prop.velY;
    if (prop.y + prop.h >= PROP_FLOOR) return breakOnFloor(prop);   // hit the floor
  }
  else {
    if (cat.stamina > 0 && ((keys["KeyQ"] && isPushing(cat, prop) && cat.facingLeft) || (keys["KeyE"] && isPushing(cat, prop) && !cat.facingLeft))) { prop.x += (0.5 * pushSpeed(cat)) / prop.weight; cat.stamina -= 0.15; }  // push it, minus its weight
    if (!isOnShelf(prop, platforms)) prop.falling = true;     // no shelf under it any more: start falling
  }
  return 0;                      // no points yet
}

function updateFloorProp(cat, prop) {
  if (prop.falling) {
    if (prop.angle > 0) prop.angle += 2;      // keep falling the way it was leaning
    else prop.angle -= 2;
    if (Math.abs(prop.angle) >= 90) return breakOnFloor(prop);
  }
  else {
    if (cat.stamina > 0 && ((keys["KeyQ"] && isPushing(cat, prop) && cat.facingLeft) || (keys["KeyE"] && isPushing(cat, prop) && !cat.facingLeft))) {
      prop.angle += (pushSpeed(cat) * 0.2 ) / prop.weight; 
      if (cat.moving && fade <= 0.9) cat.x -= pushSpeed(cat);
      cat.stamina -= 0.15;
    }  
    else prop.angle *= 0.95;                  // stopped pushing: it rocks back up
    if (Math.abs(prop.angle) > TIP_ANGLE) prop.falling = true;   // leaned too far: start falling
  }
  return 0;
}

function pushProps(cat, props, platforms) {
  let points = 0;
  for (const prop of props) {
    if (prop.broken) continue;                // skip it, like Python's continue
    if (prop.type === "shelf") points += updateShelfProp(cat, prop, platforms);
    else if (prop.type === "floor") points += updateFloorProp(cat, prop);
  }
  return points;
}
