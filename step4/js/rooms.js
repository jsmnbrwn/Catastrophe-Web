// ======================================================================
// rooms.js - what's in each room  (objectLoadKitchen etc. in gameStates.py)
// A room is: { name, background, platforms, props }
// To move something, change its x and y. A prop sits on top of a surface
// when its y = the surface's y - (the prop's picture height x scale).
// ======================================================================

const prop = (name) => loadImage("Props/" + name + ".png");   // small helper: prop("Fridge") loads Props/Fridge.png

async function loadKitchen() {
  //            image                        x    y   scale
  const platforms = [
    new Platform(await prop("platformI"),   128, 624, 4),   // left windowsill (invisible shelf)
    new Platform(await prop("platformI"),   992, 624, 4),   // right windowsill (invisible shelf)
    new Platform(await prop("Cupboard1"),   360, 696, 4),
    new Platform(await prop("Fridge"),      648, 456, 4),
    new Platform(await prop("Stove"),       896, 696, 4),
  ];
  //        image                   broken image               x    y   scale  sound    points
  const props = [
    new Prop(await prop("vase1"),     await prop("vase1A"),     148, 500, 3, "crash", 10, "shelf"),    // on the left sill
    new Prop(await prop("Plant5"),    await prop("Plant5A"),    384, 476, 4, "crash", 50, "shelf"),    // on the cupboard
    new Prop(await prop("turkey"),    await prop("turkeyA"),    675, 366, 3, "food",  1000),  // on the fridge
    new Prop(await prop("trashcan1"), await prop("trashcan1A"),  50, 740, 4, "metal", 75, "floor"),    // on the floor
    new Prop(await prop("fish1"),     await prop("fish1A"),     985, 636, 3, "food",  100),   // on the stove
    new Prop(await prop("painting6"), await prop("painting6A"), 570, 200, 4, "paper", 25),    // above the fridge
  ];
  return { name: "Kitchen", background: await loadImage("images/kitchenBackground.png"), platforms, props };
}

async function loadLounge() {
  const platforms = [
    new Platform(await prop("platformWide"),  100, 624, 4),   // left windowsill
    new Platform(await prop("platformWide"),  900, 624, 4),   // right windowsill
    new Platform(await prop("dresser1"),      540, 772, 4),   // TV cabinet, in the middle
  ];
  const props = [
    new Prop(await prop("Sofa1"),     await prop("Sofa1Fallen"),       72, 708, 4,   "book",  100, "floor"),   // on the floor
    new Prop(await prop("Plant1"),    await prop("Plant1A"),     900, 670, 4,   "metal", 25, "floor"),   // right sill
    new Prop(await prop("TV1"),       await prop("TV1A"),        572, 580, 4,   "crash", 100, "shelf"),  // on the cabinet
    new Prop(await prop("vase1"),     await prop("vase1A"),      100, 540, 3,   "crash", 25, "shelf"),   // left sill
    new Prop(await prop("vase2"),     await prop("vase2A"),     1124, 488, 3.5, "crash", 25, "shelf"),   // right sill
    new Prop(await prop("painting2"), await prop("painting2A"),  604, 384, 4,   "paper", 50),   // between the windows
  ];
  return { name: "Lounge", background: await loadImage("images/loungeBackground.png"), platforms, props };
}

async function loadBedroom() {
  const platforms = [
    new Platform(await prop("platformWide"), 108, 448, 4),   // left windowsill
    new Platform(await prop("platformWide"), 892, 448, 4),   // right windowsill
    new Platform(await prop("Bed"),          500, 772, 4),
    new Platform(await prop("Dresser2"),    1040, 732, 4),
  ];
  const props = [
    new Prop(await prop("Plant2"),         await prop("Plant2A"),         1012, 272, 4, "metal", 25, "shelf"),   // right sill
    new Prop(await prop("Plant4"),         await prop("Plant4A"),          120, 224, 4, "metal", 25, "shelf"),   // left sill
    new Prop(await prop("Globe"),          await prop("GlobeA"),           344, 272, 4, "metal", 50, "shelf"),   // left sill
    new Prop(await prop("Dresser2Mirror"), await prop("Dresser2MirrorA"), 1100, 492, 4, "crash", 75, "shelf"),   // on the dresser
    new Prop(await prop("bag1"),           await prop("bag1A"),            860, 788, 4, "paper", 50, "floor"),
    new Prop(await prop("Bookcase1"),      await prop("Bookcase1Fallen"),        20, 492, 4, "book",  100, "floor"),
    new Prop(await prop("painting4"),      await prop("painting4A"),       620, 224, 4, "paper", 50),   // between the windows
  ];
  return { name: "Bedroom", background: await loadImage("images/bedroomBackground.png"), platforms, props };
}

async function loadBathroom() {
  const platforms = [
    new Platform(await prop("Sink"),           612, 692, 4),   // in the middle
    new Platform(await prop("platformVDark"),  168, 480, 4),   // left windowsill
    new Platform(await prop("platformVDark"),  952, 480, 4),   // right windowsill
    new Platform(await prop("Bathtub"),        900, 756, 4),
  ];
  const props = [
    new Prop(await prop("mirror"),    await prop("mirrorA"),     620, 464, 4, "crash", 50),   // above the sink
    new Prop(await prop("painting5"), await prop("painting5A"),  620, 272, 4, "paper", 25),   // between the windows
    new Prop(await prop("box"),       await prop("boxA"),        228, 430, 2, "book",  75, "shelf"),   // tissues on the left sill
    new Prop(await prop("Toilet"),    await prop("ToiletFallen"),      20, 708, 4, "metal", 25, "floor"),
    new Prop(await prop("clothhang"), await prop("clothhangA"),  820, 528, 4, "book",  100),  // towel
    new Prop(await prop("piggybank"), await prop("piggybankA"), 1020, 368, 4, "crash", 500, "shelf"),  // right sill: worth jumping for!
  ];
  return { name: "Bathroom", background: await loadImage("images/bathroomBackground.png"), platforms, props };
}

// All four rooms in order, like your backgroundList in gameStates.py.
async function loadAllRooms() {
  return [await loadKitchen(), await loadLounge(), await loadBedroom(), await loadBathroom()];
}

// Un-smash everything, ready for a new game.
function fixAllProps(rooms) {
  for (const room of rooms) {
    for (const p of room.props) p.reset();
  }
}
