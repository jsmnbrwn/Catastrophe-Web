// Platforms, props, landing on things, smashing and pushing.

const sounds = {
  crash: "music/crashSound.wav",
  food:  "music/foodSound.wav",
  metal: "music/metalSound.wav",
  paper: "music/paperSound.wav",
  book:  "music/bookFallSound.wav",
};

function playSound(name) {
  // A new Audio object each time so overlapping smashes can all play
  new Audio(sounds[name]).play();
}

// Something the cat can stand on.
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

// Something that can be broken for points.
//   type "smash": click on it
//   type "shelf": push it off the shelf it's sitting on
//   type "floor": push it until it tips over
class Prop extends Platform {
  constructor(image, brokenImage, x, y, scale, sound, value, type = "smash", weight = 1) {
    super(image, x, y, scale);
    this.brokenImage = brokenImage;
    this.sound = sound;
    this.value = value;
    this.type = type;
    this.weight = weight;
    this.scale = scale;
    this.startX = x;
    this.startY = y;
    this.reset();
  }

  draw() {
    if (this.angle !== 0 && !this.broken) {
      drawTilted(this);
      return;
    }
    const img = this.broken ? this.brokenImage : this.image;
    ctx.drawImage(img, this.x, this.y, this.w, this.h);
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.w = this.image.width * this.scale;
    this.h = this.image.height * this.scale;
    this.broken = false;
    this.falling = false;
    this.velY = 0;
    this.angle = 0;         // lean in degrees
  }
}

// box has left/right/top/bottom, thing has x/y/w/h
function overlaps(box, thing) {
  return box.right > thing.x && box.left < thing.x + thing.w &&
         box.bottom > thing.y && box.top < thing.y + thing.h;
}

// Lands only when falling onto the top of a platform, so the cat can jump up through them.
function landOnPlatforms(cat, platforms) {
  if (cat.y < FLOOR) cat.onGround = false;
  if (cat.velY < 0) return;
  const box = cat.hitbox();
  const feetLastStep = cat.y - cat.velY;
  for (const p of platforms) {
    const besideIt = box.right > p.x && box.left < p.x + p.w;
    const crossedTop = feetLastStep <= p.y && cat.y >= p.y;
    if (besideIt && crossedTop) {
      cat.y = p.y;
      cat.velY = 0;
      cat.onGround = true;
    }
  }
  // S drops down through the platform
  if (keys["KeyS"] && cat.onGround && cat.y < FLOOR) { cat.y += 5; cat.onGround = false; }
}

// Returns the points scored this step.
function smashProps(cat, props) {
  let points = 0;
  if (attackPressed) {
    const box = cat.hitbox();
    for (const prop of props) {
      if (!prop.broken && overlaps(box, prop) && prop.type === "smash") {
        prop.broken = true;
        playSound(prop.sound);
        points += prop.value;
      }
    }
  }
  attackPressed = false;
  return points;
}

// Q pushes left and E pushes right, only towards the way the cat is facing.
function isPushKeyHeld(cat, prop) {
  if (!isPushing(cat, prop)) return false;
  return (keys["KeyQ"] && cat.facingLeft) || (keys["KeyE"] && !cat.facingLeft);
}

function updateShelfProp(cat, prop, platforms) {
  if (prop.falling) {
    prop.velY += 0.3;
    prop.y += prop.velY;
    if (prop.y + prop.h >= PROP_FLOOR) return breakOnFloor(prop);
  } else {
    if (cat.stamina > 0 && isPushKeyHeld(cat, prop)) {
      prop.x += (0.5 * pushSpeed(cat)) / prop.weight;
      cat.stamina -= 0.15;
    }
    if (!isOnShelf(prop, platforms)) prop.falling = true;
  }
  return 0;
}

function updateFloorProp(cat, prop) {
  if (prop.falling) {
    if (prop.angle > 0) prop.angle += 2;
    else prop.angle -= 2;
    if (Math.abs(prop.angle) >= 90) return breakOnFloor(prop);
  } else {
    if (cat.stamina > 0 && isPushKeyHeld(cat, prop)) {
      prop.angle += (pushSpeed(cat) * 0.2) / prop.weight;
      if (cat.moving && fade <= 0.9) cat.x -= pushSpeed(cat);   // heavy: the cat can't walk through it
      cat.stamina -= 0.15;
    } else {
      prop.angle *= 0.95;                                       // rocks back upright
    }
    if (Math.abs(prop.angle) > TIP_ANGLE) prop.falling = true;
  }
  return 0;
}

function pushProps(cat, props, platforms) {
  let points = 0;
  for (const prop of props) {
    if (prop.broken) continue;
    if (prop.type === "shelf") points += updateShelfProp(cat, prop, platforms);
    else if (prop.type === "floor") points += updateFloorProp(cat, prop);
  }
  return points;
}
