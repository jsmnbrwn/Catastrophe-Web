// Keyboard and mouse input.

// keys["KeyD"] is true while D is held down.
const keys = {};
window.addEventListener("keydown", (event) => { keys[event.code] = true; });
window.addEventListener("keyup",   (event) => { keys[event.code] = false; });

// Mouse position in canvas pixels, even when the canvas is scaled to fit the window.
const mouse = { x: 0, y: 0, clicked: false };

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
  mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
});

// A click presses menu buttons (mouse.clicked) and makes the cat swipe (attackPressed).
let attackPressed = false;
canvas.addEventListener("mousedown", () => {
  mouse.clicked = true;
  attackPressed = true;
});

// Called at the end of every frame so a click only counts once.
function endMouseFrame() {
  mouse.clicked = false;
}
