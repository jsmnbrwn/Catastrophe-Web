# Step 10: the human comes home

This is one of your ideas from the start. When there are **20 seconds left**, the human comes home and chases the cat.

- The human walks towards the cat, and follows it from room to room.
- If the human touches the cat **while it's on the floor**, you're caught and the level ends.
- The human can't jump, so get up on the furniture to be safe, and sprint to get away.

**Already done for you:**
- the human's pictures (`sprites/Human`): 6 walking frames, plus 2 grabbing frames for when the cat is close
- `js/human.js`, with the `Human` class:

| What | What it does |
|---|---|
| `new Human(await loadHumanAnimations())` | makes the human |
| `human.active` | `true` once the human is home |
| `human.reset()` | not home yet (for a new game) |
| `human.arrive(cat)` | comes home, through the door on the side the cat isn't on |
| `human.enterRoom(fromLeft)` | follows you into a new room. `fromLeft` is `true` if you came in on the left |
| `human.x` and `human.facingLeft` | where it is and which way it faces, like the cat |
| `human.middle()` | the middle of the human, left to right |
| `human.hitbox()` | the box you get caught by. It works with `overlaps(...)` |
| `human.draw(cat)` | draws it, reaching out when the cat is close |
| `HUMAN_SPEED` | 2 pixels a step. The cat walks at 3 and sprints at 4.8 |

Do one part, save, press Ctrl+Shift+R and test, then do the next. `___` means you fill it in.
If you get stuck, look in `STEP10-ANSWERS.md`.

**To test quickly:** set Level 1's `time` to 25 in `levels.js`, so the human comes after 5 seconds. Put it back afterwards.

---

## 1. Load the human

In `index.html`, add a script line for `js/human.js` straight after `cat.js`.

In `game.js`, near `let cat;`:

```js
let human;     // the human who chases you (human.js)
```

In `start()`, straight after the line that makes the cat:

```js
human = new Human(await ___());
```

**Test:** the game still loads, and the Console (F12) has no red errors.

## 2. Not home at the start (`game.js`, in `resetGame`)

Each new game, the human should be away again. Add one line to `resetGame` that does that. (Look at the table above.)

## 3. Coming home at 20 seconds (`game.js`, in `playingScreen`)

Under the line that works out `timeLeft`:

```js
if (timeLeft <= ___ && !human.___) human.arrive(cat);
```

`!` means "not", like Python's `not`. So this says: "if there are 20 seconds or fewer left, and the human isn't home yet".

## 4. Draw the human (`game.js`, in `drawGame`)

Straight after `cat.draw();`, so the human is in front of the cat:

```js
if (human.active) human.draw(___);
```

**Test:** with 20 seconds left, the human walks in from a door and keeps walking straight past.

## 5. Chase the cat (`game.js`, at the end of `updateGame`)

The cat's middle is `cat.x + 100`. If the human is to the left of the cat, it walks right. If it's to the right, it walks left.

```js
if (human.active) {
  const catMiddle = cat.x + 100;
  if (human.middle() < catMiddle - 5) {
    human.x += HUMAN_SPEED;
    human.facingLeft = false;
  } else if (human.middle() > catMiddle + 5) {
    human.x ___ HUMAN_SPEED;
    human.facingLeft = ___;
  }
}
```

The `- 5` and `+ 5` stop the human flipping left and right every step when it's right under the cat.

**Test:** the human follows you and turns round when you run past it. It waits underneath when you're up on furniture.

## 6. Follow you into the next room (`game.js`, in `changeRoomAtEdges`)

When you walk off the **right** edge, you come into the next room on the **left**. So add this inside the first `if`, under `fade = 1;`:

```js
if (human.active) human.enterRoom(true);
```

Now add the matching line to the `else if` part. Think about which side you come in on there.

**Test:** run into the next room, and the human comes in after you, from the same side.

## 7. Caught! (`game.js`)

Near `let newSkin`:

```js
let caught = false;      // did the human catch you?
```

In `resetGame`, set it back to `false`.

At the end of `updateGame`, under your chase code:

```js
const onFloor = cat.y >= FLOOR;
if (human.active && onFloor && overlaps(cat.hitbox(), human.hitbox()) && state === "playing") {
  caught = ___;
  endGame();
}
```

`state === "playing"` is there because `updateGame` can run a few times in one frame. Without it, `endGame` would run more than once.

Last, in `gameOverScreen`, under the other `drawText` lines:

```js
if (caught) drawText("The human caught you!", 700, 650, "#3b2438", "center", 36);
```

**Test:**
- stand on the floor and let the human reach you: "Time's up!" and "The human caught you!"
- jump onto a cupboard or the bed, and the human can't get you
- sprint away, and you can lose it

## Extra ideas

- Show "The human is home!" for 2 seconds when the human arrives, like your "Coming soon!" message.
- Make the human faster on later levels: give each level a `humanSpeed` in `levels.js` and use it instead of `HUMAN_SPEED`.
- Being caught takes 100 points off instead of ending the level.
