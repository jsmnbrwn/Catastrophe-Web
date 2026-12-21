# What changed in the tidy-up

The game plays exactly the same. All your numbers (speeds, jump, gravity, positions, points, timings) are unchanged.
The code is just split into files that each do one job, in a new `js` folder.

## Which file holds what

`index.html` loads them in this order. Each file can use everything from the files above it.

| File | What's in it | Like this in your NEA |
|---|---|---|
| `js/setup.js` | the canvas, the settings (`FLOOR`, `CAT_SCALE`, `GAME_LENGTH`, `STEP`, `skinList`), `loadImage`, `loadFrames` | the top of `main.py` |
| `js/input.js` | the keyboard (`keys`) and the mouse (`mouse`, `attackPressed`, `endMouseFrame`) | `pygame.key.get_pressed()`, `pygame.mouse` |
| `js/cat.js` | the `Cat` class, plus `loadCatAnimations(colour)` | `charClass.py` |
| `js/objects.js` | `Platform`, `Prop`, sounds, landing on platforms, smashing | `objectClass.py` |
| `js/rooms.js` | what's in each room, `loadAllRooms`, `fixAllProps` | `gameStates.py` |
| `js/menu.js` | the `Button` class, the menu pictures, the title-screen cats | `buttonClass.py` |
| `js/game.js` | one function per screen, `resetGame`, the game loop, `start()` | `main.py` |

## Where each part of your old game.js went

| Old game.js | Now |
|---|---|
| canvas, `ctx`, `skinList`, `CAT_SCALE`, `FLOOR`, `loadImage`, `loadFrames` | `setup.js` |
| `keys` and the keydown/keyup listeners | `input.js` |
| `class Cat` | `cat.js`. It now has `reset(x)`, so `resetGame` is one line for the cat, and `hitbox()`, which used to be `catHitbox` in room.js |
| loading the 4 animations inside `start()` | `loadCatAnimations(colour)` in `cat.js` |
| `let score`, `fade`, `roomIndex`, `state`... inside `start()` | the top of `game.js`, so every function can see them |
| the `if (state === "menu") { ... }` blocks | `menuScreen()`, `howToScreen()`, `playingScreen(now)`, `gameOverScreen()` |
| the inside of the while loop | `updateGame()` |
| the two long room-change lines | `changeRoomAtEdges()`, written as plain `if`s |
| drawing the room, cat, score and fade | `drawGame()` |
| the repeated `fillStyle` / `font` / `fillText` lines | `drawText(text, x, y, colour, align)` |
| `currTime` | `gameStartTime` |
| `15` (the timer) | `GAME_LENGTH` in `setup.js` |

The old room.js and menu.js were also split: the mouse moved into `input.js`, and the platforms and smashing moved into `objects.js`, so `rooms.js` is only the room layouts.

## The 3 fixes

1. `start()` now calls `requestAnimationFrame(gameLoop)` once at the end, which starts the loop.
2. `resetGame()` un-smashes every prop (`fixAllProps(rooms)`), so Play again gives you things to smash.
3. The random skin is now `Math.floor(Math.random() * skinList.length)`. `Math.random()` takes no numbers, so the `(0,4)` was ignored. It worked by luck because there are 5 skins.

## Your old files

Your old `game.js`, `room.js` and `menu.js` are in `old-code`, so you can compare them side by side. The browser doesn't load them any more.
`HOW-TO-STEP5.md` moved to `notes`. A full copy of step4 from before the tidy-up is in `Desktop\catastrophe-web-backups`.
