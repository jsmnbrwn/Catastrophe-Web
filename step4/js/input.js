// ======================================================================
// input.js - the keyboard and the mouse, all in one place
// ======================================================================

// ---------- keyboard ----------
// Pygame asks "which keys are held right now?" with pygame.key.get_pressed().
// The browser instead TELLS us when a key goes down or up, so we keep our
// own record of which keys are held in an object called "keys".
const keys = {};
window.addEventListener("keydown", (event) => { keys[event.code] = true; });
window.addEventListener("keyup",   (event) => { keys[event.code] = false; });
// After this, keys["KeyD"] is true while D is held, like key_pressed[pygame.K_d].
// Other names: "KeyA", "Space", "ShiftLeft", "KeyS" ...

// ---------- mouse position (for the menu buttons) ----------
// The canvas is 1400 x 1000 inside, but the browser can show it smaller or bigger
// on screen. So we convert the mouse position from "screen pixels" to "canvas pixels".
// Pygame did this for you with pygame.mouse.get_pos().
const mouse = { x: 0, y: 0, clicked: false };

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();              // where the canvas is on screen, and how big
  mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
  mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
});

// ---------- mouse clicks ----------
// One click does two jobs:
//   mouse.clicked -> presses menu buttons (reset at the end of every frame by endMouseFrame)
//   attackPressed -> makes the cat swipe in the game (reset by smashProps in objects.js)
let attackPressed = false;
canvas.addEventListener("mousedown", () => {
  mouse.clicked = true;
  attackPressed = true;
});

// Call this at the very END of gameLoop, so a click only counts for one frame.
function endMouseFrame() {
  mouse.clicked = false;
}
