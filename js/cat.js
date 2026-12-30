// The player's cat: movement, stamina, animation and drawing.

async function loadCatAnimations(colour) {
  const [idle, walk, run, jump] = await Promise.all([
    loadFrames(colour, "idle", 20),
    loadFrames(colour, "walk", 6),
    loadFrames(colour, "run", 6),
    loadFrames(colour, "jump", 3),
  ]);
  return { idle, walk, run, jump };
}

class Cat {
  constructor(x, animations) {
    this.animations = animations;
    this.reset(x);
  }

  reset(x) {
    this.x = x;
    this.y = FLOOR;             // y is the cat's feet
    this.velY = 0;
    this.onGround = true;
    this.facingLeft = false;
    this.moving = false;
    this.sprinting = false;
    this.frame = 0;
    this.stamina = 100;
    this.sleepy = false;        // out of stamina: can't sprint or jump until it recovers
  }

  update() {
    if (this.stamina > 20) {
      this.sleepy = false;
    }

    // Walking and sprinting
    this.sprinting = keys["ShiftLeft"] && this.moving && this.stamina > 0 && !this.sleepy;
    const runScale = this.sprinting ? 1.6 : 1;

    let dx = 0;
    if (keys["KeyD"]) { dx = 3 * runScale; this.facingLeft = false; }
    else if (keys["KeyA"]) { dx = -3 * runScale; this.facingLeft = true; }

    this.moving = dx !== 0;
    this.x += dx;

    // Jumping and gravity
    if (keys["Space"] && this.onGround && this.stamina > 15 && !this.sleepy) {
      this.velY = -15;
      this.stamina -= 10;
      this.onGround = false;
    }
    this.velY += 0.3;
    this.y += this.velY;

    if (this.y >= FLOOR) {
      this.y = FLOOR;
      this.velY = 0;
      this.onGround = true;
    }

    // Stamina drains while sprinting and recovers while resting on the ground
    if (this.sprinting) {
      this.stamina -= 0.1;
      if (this.stamina < 0) { this.stamina = 0; this.sleepy = true; }
    } else if (this.onGround && !keys["KeyQ"] && !keys["KeyE"]) {
      this.stamina += 0.2;
      if (this.stamina > 100) { this.stamina = 100; }
    }

    this.frame += this.sprinting ? 0.10 : 0.05;
  }

  currentAnimation() {
    if (!this.onGround) return this.animations.jump;
    if (this.sprinting) return this.animations.run;
    if (this.moving) return this.animations.walk;
    return this.animations.idle;
  }

  currentImage() {
    const frames = this.currentAnimation();
    if (!this.onGround) {
      if (this.velY < -3) return frames[0];   // rising
      if (this.velY < 3) return frames[1];    // top of the jump
      return frames[2];                       // falling
    }
    return frames[Math.floor(this.frame) % frames.length];
  }

  draw() {
    const image = this.currentImage();
    const w = image.width * CAT_SCALE;
    const h = image.height * CAT_SCALE;
    const drawY = this.y - h;

    if (this.facingLeft) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(image, -this.x - w, drawY, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(image, this.x, drawY, w, h);
    }
  }

  // The sprite has empty space around the cat, so the hitbox is smaller than the image.
  hitbox() {
    return {
      left:   this.x + 40,
      right:  this.x + 160,
      top:    this.y - 100,
      bottom: this.y,
    };
  }
}
