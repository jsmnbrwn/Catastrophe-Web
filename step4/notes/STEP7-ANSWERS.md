# Step 7 answers

1. `rooms: await loadAllRooms(), time: 45, target: 2000` (any numbers you like). Script line: `<script src="js/levels.js"></script>`
2. `rooms = levels[0].rooms;`
3. `rooms = levels[levelIndex].rooms;` and `state = "playing";`
   In `menuScreen`: `if (menu.play.wasClicked()) { startLevel(0); }`
4. `levels[levelIndex].time` and `levels[levelIndex].target`
5. `if (score >= levels[levelIndex].target) state = "leveldone";`
6. `startLevel(levelIndex + 1);`
   In `gameLoop`: `else if (state === "leveldone") levelDoneScreen();`
