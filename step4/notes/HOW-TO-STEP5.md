

## Part B: the menu

I've made the pictures (in `images\menu`) and a new file, `menu.js`, with:
- `mouse`: where the mouse is in canvas pixels, and `mouse.clicked`.
- `Button`: like your `buttonClass.py`, with `draw()`, `isHovered()` and `wasClicked()`.
- `loadMenu()`: loads the menu pictures and makes the buttons in the right places.
- `endMouseFrame()`: call it at the very end of `gameLoop`, so a click only counts once.

**1. Load menu.js.** In `index.html`, add `<script src="menu.js"></script>` just before the `game.js` line.

**2. Load the pictures.** In `start()`, under `const rooms = await loadAllRooms()`, add `const menu = await loadMenu();`.

**3. A state variable, like the state stack in your NEA.** One variable says which screen you're on:
```js
let state = "menu";   // "menu", "howto", "playing" or "gameover"
```

**4. In gameLoop, choose what to do by state.** The shape is:
```js
if (state === "menu") {
  ctx.drawImage(menu.background, 0, 0);
  drawTitleCats(menu.cats, colour);   // your cat on the cushion + little cats on the grass
  menu.play.draw();
  menu.howTo.draw();
  if (menu.play.wasClicked())  { /* start playing: see 5 */ }
  if (menu.howTo.wasClicked()) { state = "howto"; }
}
else if (state === "howto") {
  // draw menu.plain, then menu.howToPanel at 260, 80, then menu.back
  // Back goes to "menu"
}
else if (state === "playing") {
  // ...all your current game code (Part A)...
  // when the timer reaches 0: state = "gameover";
}
else if (state === "gameover") {
  // draw menu.plain, then menu.gameOverPanel at 300, 120
  // write the score on it with fillText (about x 700, y 430 looks right; try ctx.textAlign = "center")
  // menu.again: play again.   menu.toMenu: back to "menu"
}
endMouseFrame();
requestAnimationFrame(gameLoop);
```

**The cats on the title screen.** `drawTitleCats(menu.cats, colour)` draws your cat big on the cushion, in the colour you got, plus little cats walking along the grass. Only call it in the `"menu"` state: draw the background first, then the cats, then the buttons. It needs `colour`, which is made at the top of `start()`, so `gameLoop` can already see it.

**5. Starting a game.** The timer must start when you press Play, not when the page loads. So:
- `const currTime` has to become `let currTime`, and gets set to `performance.now()` when Play is clicked.
- Reset `score`, `roomIndex`, the cat's `x` and `y`, and `fade`.
- Set `state = "playing"`.
- Set `attackPressed = false;` too. `room.js` counts every click as a swipe, so without this, clicking Play would also make the cat swipe on the first frame.

**6. Ideas once it works:**
- Press Escape to go back to the menu.
- Show the best score on the menu.
- Pick the cat's colour on the menu.
