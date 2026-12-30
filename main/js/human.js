// ======================================================================
// human.js - the human who comes home and chases the cat (Step 10)
// The fiddly bits are done for you here: loading the pictures, where the human
// starts, drawing it facing the right way, and its hitbox.
// YOU write the rules that use it, in game.js. Follow notes/HOW-TO-STEP10.md.
// ======================================================================

const HUMAN_SCALE = 5;      // 1 art pixel = 5 screen pixels, so the human is about as tall as the fridge
const HUMAN_SPEED = 2;      // pixels per step. The cat walks at 3 and sprints at 4.8, so you can get away

async function loadHumanAnimations() {
  return {
    walk: await loadFrames("Human", "walk", 6),
    grab: await loadFrames("Human", "grab", 2),   // arms out, for when the cat is close
  };
}

class Human {
  constructor(animations) {
    this.animations = animations;
    this.w = 44 * HUMAN_SCALE;    // 220 wide
    this.h = 96 * HUMAN_SCALE;    // 480 tall
    this.reset();
  }

  // Not home yet: off the screen, doing nothing
  reset() {
    this.active = false;
    this.x = -1000;
    this.facingLeft = false;
    this.steps = 0;          // counts steps, to pick the walking picture
  }

  // Comes in through the door on the side the cat ISN'T on, so you get a moment to react
  arrive(cat) {
    this.active = true;
    this.enterRoom(cat.x > WIDTH / 2);
  }

  // You changed room, so the human follows you in from the same side, a little behind you.
  // fromLeft = true if you walked in from the left edge.
  enterRoom(fromLeft) {
    if (fromLeft) { this.x = -this.w - 250; this.facingLeft = false; }
    else          { this.x = WIDTH + 250;   this.facingLeft = true; }
  }

  // The middle of the human, left to right (like cat.x + 100 for the cat)
  middle() {
    return this.x + this.w / 2;
  }

  // The box you get caught by: the body, not the empty space around the picture.
  // It has x, y, w and h like a prop, so you can use it with overlaps(cat.hitbox(), human.hitbox())
  hitbox() {
    return { x: this.x + 40, y: FLOOR - this.h, w: this.w - 80, h: this.h };
  }

  // Draws the human. Walks normally, and reaches out when the cat is close.
  draw(cat) {
    this.steps++;
    const close = Math.abs(this.middle() - (cat.x + 100)) < 260;
    const frames = close ? this.animations.grab : this.animations.walk;
    const image = frames[Math.floor(this.steps / (close ? 20 : 12)) % frames.length];
    const y = FLOOR - this.h;
    if (this.facingLeft) {          // mirror it, the same way the cat does
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(image, -this.x - this.w, y, this.w, this.h);
      ctx.restore();
    } else {
      ctx.drawImage(image, this.x, y, this.w, this.h);
    }
  }
}
