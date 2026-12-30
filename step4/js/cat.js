// ======================================================================
// cat.js - the player's cat  (your catChar class in charClass.py)
// ======================================================================

// Loads every animation for one colour of cat.
async function loadCatAnimations(colour) {
  return {
    idle: await loadFrames(colour, "idle", 20),
    walk: await loadFrames(colour, "walk", 6),
    run:  await loadFrames(colour, "run", 6),
    jump: await loadFrames(colour, "jump", 3),
  };
}

class Cat {
  // constructor = Python's __init__
  constructor(x, animations) {
    this.animations = animations;
    this.reset(x);
  }

  // Put the cat back at the start: used when it's made, and when a new game starts.
  reset(x) {
    this.x = x;                 // "this" = Python's "self"
    this.y = FLOOR;             // y is the cat's FEET, which makes landing on things easier
    this.velY = 0;              // vertical speed (your self.vel_y)
    this.onGround = true;
    this.facingLeft = false;    // your self.left
    this.moving = false;
    this.sprinting = false;
    this.frame = 0;             // your self.current_sprite
    this.stamina = 100;
    this.sleepy = false;
  }

  // update() = your movement() + ability(): work out where the cat goes this step
  update() {

    if (this.stamina > 20) {
      this.sleepy = false;
    }

    // --- left / right ---
    if (keys["ShiftLeft"] && this.moving && this.stamina > 0 && !this.sleepy) { this.sprinting = true; }
    else { this.sprinting = false; }
    const runScale = this.sprinting ? 1.6 : 1;

    let dx = 0;
    if (keys["KeyD"]) { dx = 3 * runScale; this.facingLeft = false; }
    else if (keys["KeyA"]) { dx = -3 * runScale; this.facingLeft = true; }

    this.moving = dx !== 0;      // !== means "is not equal to" (Python's !=)
    this.x += dx;

    // --- jumping ---
    // Give the cat an upward speed once, and let gravity pull it back down.
    if (keys["Space"] && this.onGround && this.stamina > 15 && !this.sleepy) {
      this.velY = -15;           // negative = up, because y gets bigger going DOWN the screen
      this.stamina -= 10;
      this.onGround = false;
    }
    this.velY += 0.3;            // gravity: every step, fall a bit faster
    this.y += this.velY;

    // --- landing on the floor ---
    if (this.y >= FLOOR) {
      this.y = FLOOR;
      this.velY = 0;
      this.onGround = true;
    }

    if ( this.sprinting) {
      this.stamina -= 0.1;
      if (this.stamina < 0) { this.stamina = 0; this.sleepy = true; }
    } else if (this.onGround && !keys["KeyQ"] && !keys["KeyE"]) {
      this.stamina += 0.2;
      if (this.stamina > 100) { this.stamina = 100; }
    // --- animation speed ---
    }
    this.frame += this.sprinting ? 0.10 : 0.05;
  }

  // Pick which list of frames to show, like the if/elif chain in your update()
  currentAnimation() {
    if (!this.onGround) return this.animations.jump;   // ! means "not"
    if (this.sprinting) return this.animations.run;
    if (this.moving) return this.animations.walk;
    return this.animations.idle;
  }

  // Pick the one picture to show right now
  currentImage() {
    const frames = this.currentAnimation();
    if (!this.onGround) {                 // in the air: pick by speed, not by time
      if (this.velY < -3) return frames[0];   // going up
      if (this.velY < 3) return frames[1];    // at the top
      return frames[2];                       // coming down
    }
    // Math.floor = int() in Python. % wraps it back to 0 at the end of the list.
    return frames[Math.floor(this.frame) % frames.length];
  }

  draw() {
    const image = this.currentImage();
    const w = image.width * CAT_SCALE;
    const h = image.height * CAT_SCALE;
    const drawY = this.y - h;            // y is the feet, so draw upwards from there

    if (this.facingLeft) {
      // Pygame: pygame.transform.flip(image, True, False)
      // Canvas: mirror the whole drawing area, draw, then put it back.
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(image, -this.x - w, drawY, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(image, this.x, drawY, w, h);
    }
  }

  // The part of the 200x120 cat picture that is actually cat.
  // The sprite has empty space around it, so we use a smaller box.
  // (Your charClass used CAT_WIDTH = 14 and CAT_HEIGHT = 13 for the same reason.)
  hitbox() {
    return {
      left:   this.x + 40,
      right:  this.x + 160,
      top:    this.y - 100,
      bottom: this.y,
    };
  }
}
