// The human who comes home near the end of a level and chases the cat.

const HUMAN_SCALE = 5;
const HUMAN_SPEED = 2;      // slower than the cat (3 walking, 4.8 sprinting)

async function loadHumanAnimations() {
  const [walk, grab] = await Promise.all([loadFrames("Human", "walk", 6), loadFrames("Human", "grab", 2)]);
  return { walk, grab };
}

class Human {
  constructor(animations) {
    this.animations = animations;
    this.w = 44 * HUMAN_SCALE;
    this.h = 96 * HUMAN_SCALE;
    this.reset();
  }

  reset() {
    this.active = false;
    this.x = -1000;
    this.facingLeft = false;
    this.steps = 0;
  }

  // Enters from the side the cat isn't on, so the player has time to react.
  arrive(cat) {
    this.active = true;
    this.enterRoom(cat.x > WIDTH / 2);
  }

  // Follows the cat into a new room, a little way behind it.
  enterRoom(fromLeft) {
    if (fromLeft) { this.x = -this.w - 250; this.facingLeft = false; }
    else          { this.x = WIDTH + 250;   this.facingLeft = true; }
  }

  middle() {
    return this.x + this.w / 2;
  }

  // Walks towards the cat, with a small dead zone so it doesn't jitter.
  chase(cat) {
    const catMiddle = cat.x + 100;
    if (this.middle() < catMiddle - 5) { this.facingLeft = false; this.x += HUMAN_SPEED; }
    else if (this.middle() > catMiddle + 5) { this.facingLeft = true; this.x -= HUMAN_SPEED; }
  }

  // x/y/w/h, so it works with overlaps()
  hitbox() {
    return { x: this.x + 40, y: FLOOR - this.h, w: this.w - 80, h: this.h };
  }

  draw(cat) {
    this.steps++;
    const close = Math.abs(this.middle() - (cat.x + 100)) < 260;
    const frames = close ? this.animations.grab : this.animations.walk;
    const image = frames[Math.floor(this.steps / (close ? 20 : 12)) % frames.length];
    const y = FLOOR - this.h;
    if (this.facingLeft) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(image, -this.x - this.w, y, this.w, this.h);
      ctx.restore();
    } else {
      ctx.drawImage(image, this.x, y, this.w, this.h);
    }
  }
}
