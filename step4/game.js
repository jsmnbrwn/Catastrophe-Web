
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

    this.frame += (this.sprinting ? 0.10 : 0.05) 

  }
  // Pick which list of frames to show, like the if/elif chain in your update()
  currentAnimation() {
    if (!this.onGround) return this.animations.jump;   // ! means "not"
    if (this.sprinting) return this.animations.run;
    if (this.moving) return this.animations.walk;
    return this.animations.idle;
  }

  draw() {
    const frames = this.currentAnimation();                                // animation speed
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
  const STEP = 1000 / 144;
  const rooms = await loadAllRooms()
  const menu = await loadMenu()
  
  const colour = skinList[Math.floor(Math.random(0,4)*5)];
  const animations = {
    idle: await loadFrames(colour, "idle", 20),
    walk: await loadFrames(colour, "walk", 6),
    run:  await loadFrames(colour, "run", 6),   // loaded ready for TRY THIS 2
    jump: await loadFrames(colour, "jump", 3),
  };
  const cat = new Cat(600, animations);           // Python: cat = catChar(600, ...)
  
  let score = 0
  let fade = 0;
  let roomIndex = 0;
  let state = "menu";
  let lastTime = performance.now();
  let leftover = 0; 
  let currTime = performance.now() 

  function resetGame() {
    score = 0
  }


  function gameLoop(now) {

    if (state == "menu"){
      menu.play.draw();
      menu.howTo.draw();
      if (menu.play.wasClicked()) {
        
      }
    }
    else if (state === "howto") {

    }
    else if (state === "playing") {
    leftover += now - lastTime;
    lastTime = now;
    if (leftover > 250) leftover = 250; 


    let timer = 15 - Math.floor((performance.now() - currTime) / 1000)
    if (timer <= 0) {
      ctx.fillText("Time is up! Press R to Restart",350, 500)
      if (keys["KeyR"]) { start(); return; }
      else {   requestAnimationFrame(gameLoop); return; }

    }
    while (leftover >= STEP) {

      if (fade <= 0.9) cat.update();

      if (cat.x > 1280) { roomIndex != 3 ? roomIndex++ : roomIndex = 0; cat.x = -60; fade = 1; }
      else if (cat.x < -80) { roomIndex != 0 ? roomIndex-- : roomIndex = 3; cat.x = 1260; fade = 1; }

      landOnPlatforms(cat, rooms[roomIndex].platforms);
      score += smashProps(cat, rooms[roomIndex].props);

      if (fade > 0) fade -= 0.008;
      leftover -= STEP;
    }

    const room = rooms[roomIndex];

    ctx.drawImage(room.background, 0, 0);          // bottom layer
    for (const p of room.platforms) p.draw();
    for (const p of room.props) p.draw();
    cat.draw();
    
    ctx.fillStyle = "white";
    ctx.font = "50px Arial";
    ctx.fillText("Score: " + score, 30, 970);
    ctx.fillText(timer, 30, 40);
    
    if (fade > 0) {                                  // top layer
      ctx.globalAlpha = fade;
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, 1400, 1000);
      ctx.globalAlpha = 1;
    }

  requestAnimationFrame(gameLoop);   // 4. "run me again next frame" 
    

    }
    else if (state === "gameover"){

    }
    
  }
  endMouseFrame();
  requestAnimationFrame(gameLoop)
}

start();
