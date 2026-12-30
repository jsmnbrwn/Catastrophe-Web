// Loading screen: a cat asleep on a bookcase while the progress bar fills, then it wakes up.

const LOADING_SCALE = 3;
const PILE_X = 415;          // where the pile of furniture is drawn
const PILE_Y = 534;
const BOOKCASE_TOP = PILE_Y + 10 * LOADING_SCALE;

// 5 x 7 pixel letters for the title
const TITLE_FONT = {
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
};

const loadingScreen = { pile: null, sleep: [], stand: null };

// Loads the few images the loading screen needs. Called before anything else.
async function loadLoadingScreen() {
  [loadingScreen.pile, loadingScreen.sleep, loadingScreen.stand] = await Promise.all([
    loadImage("images/loading/pile.png"),
    loadFrames("White", "sleep", 2),
    loadImage("sprites/White/stand.png"),
  ]);
}

// Drawn once at 1 pixel per art pixel, then scaled up, so the letters stay crisp
let titleImage = null;
function drawPixelTitle(text, y, size, colour) {
  if (!titleImage) {
    titleImage = document.createElement("canvas");
    titleImage.width = text.length * 6 - 1;
    titleImage.height = 7;
    const g = titleImage.getContext("2d");
    g.fillStyle = colour;
    [...text].forEach((letter, i) => {
      TITLE_FONT[letter].forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === "1") g.fillRect(i * 6 + rx, ry, 1, 1);
        }
      });
    });
  }
  const w = titleImage.width * size;
  ctx.drawImage(titleImage, (WIDTH - w) / 2, y, w, titleImage.height * size);
}

function drawProgressBar(progress) {
  const x = 446, y = 288, w = 508, h = 64;
  ctx.fillStyle = "#6b7278";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#9aa0a6";
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);

  const filled = (w - 20) * progress;
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(x + 10, y + 10, filled, h - 20);
  ctx.fillStyle = "#9aa0a6";
  for (let sx = x + 14; sx < x + 10 + filled - 4; sx += 9) {
    ctx.fillRect(sx, y + 14, 4, h - 28);
  }
}

// awake = true once everything has loaded
function drawLoadingScreen(awake) {
  ctx.fillStyle = "#202020";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawPixelTitle("CATASTROPHE", 70, 15, "#9aa0a6");

  const progress = loading.total ? loading.done / loading.total : 0;
  drawProgressBar(progress);

  const pile = loadingScreen.pile;
  if (!pile) return;
  ctx.drawImage(pile, PILE_X, PILE_Y, pile.width * LOADING_SCALE, pile.height * LOADING_SCALE);

  // The cat sleeps (breathing slowly) until loading finishes, then stands up
  const t = performance.now() / 1000;
  const image = awake ? loadingScreen.stand : loadingScreen.sleep[Math.floor(t * 1.5) % 2];
  const w = image.width * LOADING_SCALE;
  const h = image.height * LOADING_SCALE;
  ctx.drawImage(image, WIDTH / 2 - w / 2, BOOKCASE_TOP - h + LOADING_SCALE, w, h);

  if (!awake) {
    ctx.fillStyle = "#9aa0a6";
    ctx.font = "28px Arial";
    const bob = Math.sin(t * 2) * 6;
    ctx.fillText("z", 790, BOOKCASE_TOP - 80 + bob);
    ctx.fillText("z", 815, BOOKCASE_TOP - 110 - bob);
  }
}

// Shows the loading screen until `work` finishes, then the cat wakes, and it fades out.
async function showLoadingScreen(work) {
  await loadLoadingScreen();
  const shownAt = performance.now();
  let awake = false;
  let fadeOut = 0;
  const timer = setInterval(() => {
    drawLoadingScreen(awake);
    if (fadeOut > 0) {
      ctx.globalAlpha = fadeOut;
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.globalAlpha = 1;
    }
  }, 50);

  const result = await work;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  await wait(Math.max(0, 1200 - (performance.now() - shownAt)));   // never just flash
  awake = true;
  await wait(700);
  for (fadeOut = 0.1; fadeOut <= 1; fadeOut += 0.1) await wait(30);
  clearInterval(timer);
  return result;
}
