# Step 6: pushing things over

Right now every prop breaks when you click. After this step there are 3 kinds:

| Kind | How you break it | Which props |
|---|---|---|
| `"smash"` | click, like now | turkey, fish1, all the paintings, mirror, Dresser2Mirror, clothhang (the towel) |
| `"shelf"` | walk into it until it slides off the edge, then it falls and breaks | vase1 (both), vase2, Plant5, TV1, Plant2, Plant4, Globe, box, piggybank |
| `"floor"` | walk into it until it tips over | trashcan1, Sofa1, Plant1, bag1, Bookcase1, Toilet |

Want something in a different group? Just give it a different kind in step 2.

**Already done for you:** `js/push.js` has helpers for the fiddly bits, and there are 3 new pictures in `Props`
(`Sofa1Fallen`, `ToiletFallen`, `Bookcase1Fallen`). Nothing uses them yet: that's your job.

Do one step, save, press Ctrl+Shift+R, test, then do the next. `___` means you fill it in.
Stuck? Ask me, or look in `STEP6-ANSWERS.md`.

---

## 1. Load the helper file (`index.html`)

Add a script line for `js/push.js`, straight after the `objects.js` one. Copy how the others look.

**Test:** the game plays as before, and the Console (F12) has no red errors.

## 2. Give every prop a type (`objects.js`, then `rooms.js`)

In the `Prop` constructor, add one more thing to the end of the brackets, and save it:

```js
constructor(image, brokenImage, x, y, scale, sound, value, type = "smash") {
  ...
  this.type = ___;
```

`type = "smash"` is a default, the same as in Python: `def __init__(self, ..., type="smash")`.
So the props you click don't need changing.

Now in `rooms.js`, add `"shelf"` or `"floor"` after the points, using the table above:

```js
new Prop(await prop("vase1"), await prop("vase1A"), 148, 500, 3, "crash", 10, "shelf"),
```

For the sofa, toilet and bookcase, also change the broken picture to the new one, e.g. `"Sofa1A"` to `"Sofa1Fallen"`.

**Test:** the game still plays the same.

## 3. Clicking only breaks "smash" props (`objects.js`, `smashProps`)

Add one more check to the `if`. "And" is `&&`, "is equal to" is `===`.

```js
if (!prop.broken && ___ && overlaps(box, prop)) {
```

**Test:** the turkey and paintings still break when you click. The vases and trash can don't.

## 4. Let props remember where they started (`objects.js`, `Prop`)

Pushed props move, so Play again has to put them back. Do what `Cat` does: give `Prop` a `reset()`.

In the constructor, swap `this.broken = false;` for:

```js
this.startX = x;
this.startY = y;
this.scale = scale;
this.reset();
```

Then add this under the constructor:

```js
reset() {
  this.x = this.startX;
  this.y = this.startY;
  this.w = this.image.width * this.scale;
  this.h = this.image.height * this.scale;
  this.broken = ___;
  this.falling = false;   // has it started to fall?
  this.velY = 0;          // falling speed, like the cat's
  this.angle = 0;         // how far it's leaning, in degrees
}
```

Last, in `rooms.js`, find `fixAllProps` and change `p.broken = false;` so it calls your new `reset()` instead.

**Test:** smash some things, let the time run out, click Play again. They're all fixed.

## 5. Push things off shelves (`objects.js`, new function)

Add this at the bottom of `objects.js`. It works on one prop, and gives back the points:

```js
function updateShelfProp(cat, prop, platforms) {
  if (prop.falling) {
    prop.velY += ___;            // gravity: use the same number as the cat
    prop.y += ___;
    if (prop.y + prop.h >= PROP_FLOOR) return breakOnFloor(prop);   // hit the floor
  }
  else {
    if (isPushing(cat, prop)) prop.x += pushSpeed(cat);
    if (!isOnShelf(prop, platforms)) ___;     // no shelf under it any more: start falling
  }
  return 0;                      // no points yet
}
```

`isPushing`, `pushSpeed`, `isOnShelf` and `breakOnFloor` are in `push.js`. Have a read, each one is short.

Then add the function that goes through all the props:

```js
function pushProps(cat, props, platforms) {
  let points = 0;
  for (const prop of props) {
    if (prop.broken) continue;                // skip it, like Python's continue
    if (prop.type === "shelf") points += updateShelfProp(cat, prop, platforms);
  }
  return points;
}
```

Finally, use it in `game.js`. In `updateGame()`, under the `smashProps` line, add a line like it that calls
`pushProps`. It needs the cat, this room's props **and** this room's platforms.

**Test:** jump on the left windowsill in the kitchen and walk into the vase. It should slide, drop off the end,
smash on the floor and give you 10 points.

## 6. Tip things over on the floor (`objects.js`, new function)

Same idea, but the prop leans instead of sliding. A minus angle leans left, a plus angle leans right.

```js
function updateFloorProp(cat, prop) {
  if (prop.falling) {
    if (prop.angle > 0) prop.angle += 2;      // keep falling the way it was leaning
    else prop.angle -= ___;
    if (Math.abs(prop.angle) >= 90) return breakOnFloor(prop);
  }
  else {
    if (isPushing(cat, prop)) prop.angle += pushSpeed(cat) * 0.2;
    else prop.angle *= 0.95;                  // stopped pushing: it rocks back up
    if (Math.abs(prop.angle) > TIP_ANGLE) ___;   // leaned too far: start falling
  }
  return 0;
}
```

`Math.abs` is Python's `abs`: it ignores the minus, so one check works for both directions.

Then add a line to `pushProps` for `"floor"` props, under the `"shelf"` one.

**Test:** walk into the kitchen trash can. You get the 75 points, but you don't see it lean yet.

## 7. Draw the leaning (`objects.js`, `Prop`'s `draw`)

At the very top of `draw()`, add:

```js
if (this.angle !== 0 && !this.broken) {
  drawTilted(this);
  return;          // already drawn, so stop here
}
```

**Test:** the trash can leans, tips over and spills. Push it a little and stop: it rocks back up.

The bookcase and toilet are right against the left wall, so push those from the right.

---

## Try this

- Make things easier or harder to tip: change `TIP_ANGLE` in `push.js`.
- Make heavy things need a sprint: in `updateFloorProp`, only push the sofa and bookcase if `cat.sprinting` is true.
  (Hint: you could give those props a new kind, `"heavy"`.)
- More points for things that are harder to reach.
