// Helpers for pushing props off shelves and tipping them over.

const PROP_FLOOR = 932;   // where the bottom of a fallen prop rests
const TIP_ANGLE = 20;     // degrees: lean past this and it falls over

// The prop must be touching the cat and in front of it.
function isPushing(cat, prop) {
  if (!overlaps(cat.hitbox(), prop)) return false;
  const catMiddle = cat.x + 100;
  const propMiddle = prop.x + prop.w / 2;
  if (cat.facingLeft) return propMiddle < catMiddle;
  return propMiddle > catMiddle;
}

// The cat's speed this step: negative is left
function pushSpeed(cat) {
  const speed = cat.sprinting ? 4.8 : 3;
  return cat.facingLeft ? -speed : speed;
}

// Is there still a platform under the middle of the prop?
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

// Swaps in the broken image lying on the floor and returns the prop's points.
function breakOnFloor(prop) {
  const scale = prop.w / prop.image.width;
  const middle = prop.x + prop.w / 2;
  const left = prop.x;
  const right = prop.x + prop.w;
  prop.w = prop.brokenImage.width * scale;
  prop.h = prop.brokenImage.height * scale;
  if (prop.angle > 0) prop.x = right;                // tipped right
  else if (prop.angle < 0) prop.x = left - prop.w;   // tipped left
  else prop.x = middle - prop.w / 2;                 // fell straight down off a shelf
  prop.x = Math.max(0, Math.min(prop.x, WIDTH - prop.w));
  prop.y = PROP_FLOOR - prop.h;
  prop.broken = true;
  playSound(prop.sound);
  return prop.value;
}

// Draws a prop rotated about its bottom corner, like something tipping over.
function drawTilted(prop) {
  const right = prop.angle > 0;
  const cornerX = right ? prop.x + prop.w : prop.x;
  const cornerY = prop.y + prop.h;
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.rotate(prop.angle * Math.PI / 180);
  ctx.drawImage(prop.image, right ? -prop.w : 0, -prop.h, prop.w, prop.h);
  ctx.restore();
}
