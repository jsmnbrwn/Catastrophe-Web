// ======================================================================
// CATastrophe web version - STEP 2: make the cat walk and jump
// ======================================================================
// New ideas in this step:
//   1. A GAME LOOP      (your "while run:" loop in main.py)
//   2. KEYBOARD INPUT   (your pygame.key.get_pressed())
//   3. A CAT CLASS      (your catChar class in charClass.py)
//   4. ANIMATION        (your idle / walk / jump frame lists)
// ======================================================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const skinList = ["White", "Calico", "Gray", "Tortoise", "Black"];
const CAT_SCALE = 4;
const FLOOR = 960;      // the y value of the kitchen floor (bottom of the cat's feet)

// Same helper as Step 1
function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load " + path));
    img.src = path;
  });
}

// Loads a list of frames, e.g. loadFrames("White", "walk", 6) loads "walk 1.png" ... "walk 6.png".
// Same idea as the self.walk.append(...) lines in charClass.py, but in a loop.
async function loadFrames(colour, name, count) {
  const frames = [];
  for (let i = 1; i <= count; i++) {
    frames.push(await loadImage("sprites/" + colour + "/" + name + " " + i + ".png"));
  }
  return frames;
}

// ----------------------------------------------------------------------
// KEYBOARD INPUT
// Pygame asks "which keys are held right now?" with pygame.key.get_pressed().
// The browser instead TELLS us when a key goes down or up, so we keep our
// own record of which keys are held in an object called "keys".
// ----------------------------------------------------------------------
const keys = {};
window.addEventListener("keydown", (event) => { keys[event.code] = true; });
window.addEventListener("keyup",   (event) => { keys[event.code] = false; });
// After this, keys["KeyD"] is true while D is held, like key_pressed[pygame.K_d].
// Other names: "KeyA", "Space", "ShiftLeft", "KeyC" ...

// ----------------------------------------------------------------------
// THE CAT CLASS  (your catChar class)
// ----------------------------------------------------------------------
class Cat {
  // constructor = Python's __init__
  constructor(x, animations) {
    this.x = x;                 // "this" = Python's "self"
    this.y = FLOOR;             // y is the cat's FEET, which makes landing on things easier later
    this.velY = 0;              // vertical speed (your self.vel_y)
    this.onGround = true;
    this.facingLeft = false;    // your self.left
    this.moving = false;
    this.sprinting = false;
    this.animations = animations;
    this.frame = 0;             // your self.current_sprite
  }

  // update() = your movement() + ability(): work out where the cat goes this frame
  update() {
    // --- left / right ---
    let dx = 0;
    let runScale = 1
    if (keys["ShiftLeft"] && this.moving) { runScale = 1.6; this.sprinting = true }
    else { runScale = 1; this.sprinting = false }
    
    if (keys["KeyD"]) { dx = 3 * runScale; this.facingLeft = false; }
    else if (keys["KeyA"]) { dx = -3 * runScale; this.facingLeft = true; }
    
    this.moving = dx !== 0;      // !== means "is not equal to" (Python's !=)
    this.x += dx;

    // --- jumping ---
    // Your Python used a jumpCount and a quadratic. This is a simpler way to get
    // the same arc: give the cat an upward speed once, and let gravity pull it back down.
    if (keys["Space"] && this.onGround) {
      this.velY = -15;           // negative = up, because y gets bigger going DOWN the screen
      this.onGround = false;
    }
    this.velY += 0.3;              // gravity: every frame, fall a bit faster
    this.y += this.velY;

    // --- landing on the floor ---
    if (this.y >= FLOOR) {
      this.y = FLOOR;
      this.velY = 0;
      this.onGround = true;
    }
  }
  // Pick which list of frames to show, like the if/elif chain in your update()
  currentAnimation() {
    if (!this.onGround) return this.animations.jump;   // ! means "not"
    if (this.sprinting) return this.animations.run;
    if (this.moving) return this.animations.walk;
    return this.animations.idle;
  }

  draw() {
    const frames = this.currentAnimation();
    this.frame += (this.sprinting ? 0.10 : 0.05)                                 // animation speed
    let image = frames[Math.floor(this.frame) % frames.length];
    if (this.onGround == false) {
      if (this.velY < -3) {image = frames[0]}
      else if (this.velY < 3) {image = frames[1]}
      else {image = frames[2]}
    }
    // Math.floor = int() in Python. % wraps it back to 0 at the end of the list.

    const w = image.width * CAT_SCALE;
    const h = image.height * CAT_SCALE;
    const drawX = this.x;
    const drawY = this.y - h;                            // y is the feet, so draw upwards from there

    if (this.facingLeft) {
      // Pygame: pygame.transform.flip(image, True, False)
      // Canvas: mirror the whole drawing area, draw, then put it back.
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(image, -drawX - w, drawY, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(image, drawX, drawY, w, h);
    }
  }
}

// ----------------------------------------------------------------------
// START + GAME LOOP
// ----------------------------------------------------------------------
async function start() {
  const rooms = await loadAllRooms()
  let roomIndex = 0;
  const colour = skinList[Math.floor(Math.random(0,4)*5)];
  const animations = {
    idle: await loadFrames(colour, "idle", 20),
    walk: await loadFrames(colour, "walk", 6),
    run:  await loadFrames(colour, "run", 6),   // loaded ready for TRY THIS 2
    jump: await loadFrames(colour, "jump", 3),
  };
  const cat = new Cat(600, animations);           // Python: cat = catChar(600, ...)
  let score = 0
  const currTime = performance.now() 

  function resetGame() {
    score = 0
  }


  function gameLoop() {


    let timer = 15 - Math.floor((performance.now() - currTime) / 1000)
    if (timer <= 0) {
      ctx.fillText("Time is up! Press R to Restart",350, 500)
      if (keys["KeyR"]) { start(); return; }
      else {   requestAnimationFrame(gameLoop); return; }

    } 

    cat.update();                       // 1. move things

    if (cat.x > 1200) { roomIndex != 3 ? roomIndex++ : roomIndex = 0}
    else if (cat.x < 0) { roomIndex != 0 ? roomIndex-- : roomIndex = 3}
    const room = rooms[roomIndex];

    landOnPlatforms(cat, room.platforms);
    score += smashProps(cat, room.props);
    ctx.drawImage(background, 0, 0);    // 2. draw the background over last frame
    for (const p of room.platforms) p.draw();
    for (const p of room.props) p.draw();
    cat.draw();                         // 3. draw the cat on top
    ctx.fillStyle = "white";
    ctx.font = "50px Arial";
    ctx.fillText("Score: " + score, 30, 970);
    ctx.fillText(timer, 30 , 40)
    requestAnimationFrame(gameLoop);    // 4. "run me again next frame"
    
  }
  gameLoop();
}

start();

// ======================================================================
// TRY THIS (save, then F5):
//  1. Make the cat jump higher, then make it floatier. (Which two numbers?)
//  2. SPRINT: make the cat move faster while Left Shift is held, and use the
//     "run" animation when it does. (Hint: keys["ShiftLeft"], and look at how
//     currentAnimation() picks between walk and idle.)
//  3. Stop the cat walking off the left and right edges of the screen.
//     (The screen is 1400 wide. Later, the edges will take you to the next room.)
//  4. Change the cat to the Black cat. Can you make it pick a RANDOM colour
//     each time you refresh? (Hint: Math.random() and Math.floor())
// ======================================================================
