# Step 7: levels

Right now there is one house, and the game ends when the time runs out. After this step:

- each level has its own **rooms**, **time** and **target score**
- reach the target before the time runs out and you get a "Level done!" screen with a **NEXT** bowl
- miss it and you get "Time's up!", and PLAY AGAIN lets you retry the same level

Your house is level 1. To start with, level 2 is the same house but harder, so you can test everything
before you make any new rooms. New rooms come after this.

**Already done for you:** a "Level done!" board (`menu.levelDonePanel`) and a NEXT bowl (`menu.next`) in `menu.js`.

Do one step, save, press Ctrl+Shift+R, test, then do the next. `___` means you fill it in.
Stuck? Ask me, or look in `STEP7-ANSWERS.md`.

---

## 1. Make the list of levels (new file `js/levels.js`)

```js
// levels.js - every level in the game, in order
async function loadLevels() {
  return [
    { name: "Level 1", rooms: await loadAllRooms(), time: 60, target: 1500 },
    { name: "Level 2", rooms: ___, time: ___, target: ___ },
  ];
}
```

Each `{ ... }` is like a Python dictionary, but you read it with a dot: `level.time` instead of `level["time"]`.

For level 2's rooms, use the same thing as level 1. Pick a shorter time or a bigger target.
All the props in the house add up to 2735 points, so keep the target under that.

Then add a script line for `js/levels.js` in `index.html`, straight after `rooms.js`.

**Test:** the game plays as before, and the Console (F12) has no red errors.

## 2. Remember which level you're on (`game.js`)

At the top, near `let rooms;`:

```js
let levels;            // every level (levels.js)
let levelIndex = 0;    // 0 is level 1, because lists start at 0
```

In `start()`, change the `rooms = await loadAllRooms();` line to these two:

```js
levels = await loadLevels();
rooms = levels[___].rooms;      // start with the first level
```

**Test:** still plays as before.

## 3. A function that starts a level (`game.js`, under `resetGame`)

```js
function startLevel(number) {
  levelIndex = number;
  rooms = levels[levelIndex].___;    // swap in this level's rooms
  resetGame();
  state = ___;                       // which screen is the game on?
}
```

Then in `menuScreen`, clicking Play should start the first level. Swap the two things inside `{ }` for one call to `startLevel`.

You don't need to change PLAY AGAIN: `resetGame` keeps you on the same level.

**Test:** Play still starts the game.

## 4. Each level's own time and target (`game.js`)

In `playingScreen`, the timer uses `GAME_LENGTH`. Use this level's time instead:

```js
const timeLeft = levels[levelIndex].___ - Math.floor(...);    // leave the rest of the line as it is
```

In `drawGame`, show the target next to the score:

```js
drawText("Score: " + score + " / " + levels[levelIndex].___, 30, 970, "white");
```

And put the level's name in the bottom right corner, under that line:

```js
drawText(levels[levelIndex].name, 1370, 970, "white", "right");
```

**Test:** the timer starts at 60 and the bottom says `Score: 0 / 1500`.

## 5. Did you reach the target? (`game.js`, end of `endGame`)

Swap `state = "gameover";` for:

```js
if (score >= ___) state = "leveldone";
else state = "gameover";
```

(Don't test this one yet: the `"leveldone"` screen doesn't exist until step 6.)

## 6. The Level done screen (`game.js`, under `gameOverScreen`)

```js
function levelDoneScreen() {
  const lastLevel = levelIndex === levels.length - 1;    // true on the final level

  ctx.drawImage(menu.plain, 0, 0);
  ctx.drawImage(menu.levelDonePanel, 300, 120);
  drawText(score, 700, 440, "black", "center");
  menu.toMenu.draw();

  if (lastLevel) drawText("You finished every level!", 700, 520, "#e8707a", "center", 30);
  else {
    menu.next.draw();
    if (menu.next.wasClicked()) startLevel(___);         // the level after this one
  }
  if (menu.toMenu.wasClicked()) { state = "menu"; }
}
```

Then add `"leveldone"` to `gameLoop`, copying how the other screens look.

**Test:** in `levels.js`, set level 1's `time` to 15 and `target` to 10, so it's quick to check.

- Break something, wait for the time to run out: "Level done!", then NEXT starts level 2.
- Break nothing: "Time's up!", and PLAY AGAIN starts the same level again.
- Finish level 2: "You finished every level!" and no NEXT bowl.

Put the real numbers back afterwards.

## Extra ideas

- Finish as soon as you reach the target, instead of waiting for the time. (Hint: it's one more check next to `timeLeft <= 0`.)
- Say how many points you missed by on the "Time's up!" screen.
- Remember the highest level reached with `localStorage`, like the best score in `customize.js`.

## Next: a real second house

To make different rooms you'll write functions like `loadKitchen()`, with new backgrounds and different props.
Two things to remember when you place them:

- a prop with no type breaks when you click. Things on shelves need `"shelf"` and things on the ground need `"floor"`.
- plants and the bag should always be `"shelf"` or `"floor"`: their broken pictures are a different shape, so they'd get squashed if you clicked them.
