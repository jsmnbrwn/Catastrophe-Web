// ======================================================================
// push.js - helpers for pushing things over (Step 6)
// The fiddly bits are done for you here. YOU write the rules that use them,
// in objects.js. Follow notes/HOW-TO-STEP6.md.
// ======================================================================

const PROP_FLOOR = 932;   // where the bottom of a prop rests on the floor
const TIP_ANGLE = 20;     // push something past this many degrees and it falls over

// Is the cat walking into this prop?
// The prop has to be touching the cat AND in front of it, so you can't drag things behind you.
function isPushing(cat, prop) {
  if (!overlaps(cat.hitbox(), prop)) return false;
  const catMiddle = cat.x + 100;
  const propMiddle = prop.x + prop.w / 2;
  if (cat.facingLeft) return propMiddle < catMiddle;
  return propMiddle > catMiddle;
}

// How far the cat moves in one step: minus = left, plus = right (same numbers as cat.js)
function pushSpeed(cat) {
  const speed = cat.sprinting ? 4.8 : 3;
  return cat.facingLeft ? -speed : speed;
}

// Is there still a shelf under the middle of this prop?
function isOnShelf(prop, platforms) {
  const middle = prop.x + prop.w / 2;
  const bottom = prop.y + prop.h;
  for (const p of platforms) {
    const above = middle > p.x && middle < p.x + p.w;
    const closeEnough = Math.abs(bottom - p.y) < 56;
    if (above && closeEnough) return true;
  }
  return false;
}

// Break a pushed prop: play its sound, and leave the broken picture lying on the floor.
// Gives back its points, so you can write: points += breakOnFloor(prop);
function breakOnFloor(prop) {
  const scale = prop.w / prop.image.width;
  const middle = prop.x + prop.w / 2;
  const left = prop.x;                          // remember the old edges before the width changes
  const right = prop.x + prop.w;
  prop.w = prop.brokenImage.width * scale;      // the broken picture can be a different size
  prop.h = prop.brokenImage.height * scale;
  if (prop.angle > 0) prop.x = right;                // fell right: starts at its old right edge
  else if (prop.angle < 0) prop.x = left - prop.w;   // fell left: ends at its old left edge
  else prop.x = middle - prop.w / 2;                 // came off a shelf: lands straight below
  prop.x = Math.max(0, Math.min(prop.x, 1400 - prop.w));   // keep it on the screen
  prop.y = PROP_FLOOR - prop.h;
  prop.broken = true;
  playSound(prop.sound);
  return prop.value;
}

// Draws a prop leaning over by prop.angle degrees. It turns around its bottom corner,
// like a real thing tipping over. (Pygame: pygame.transform.rotate)
function drawTilted(prop) {
  const right = prop.angle > 0;
  const cornerX = right ? prop.x + prop.w : prop.x;
  const cornerY = prop.y + prop.h;
  ctx.save();
  ctx.translate(cornerX, cornerY);                  // move (0, 0) to the corner
  ctx.rotate(prop.angle * Math.PI / 180);           // turn the paper (canvas uses radians)
  ctx.drawImage(prop.image, right ? -prop.w : 0, -prop.h, prop.w, prop.h);
  ctx.restore();                                    // turn it back
}
