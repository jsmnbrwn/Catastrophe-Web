// ======================================================================
// rooms.js - what's in each room  (objectLoadKitchen etc. in gameStates.py)
// A room is: { name, background, platforms, props }
// To move something, change its x and y. A prop sits on top of a surface
// when its y = the surface's y - (the prop's picture height x scale).
// ======================================================================

const prop = (name) => loadImage("Props/" + name + ".png");   // small helper: prop("Fridge") loads Props/Fridge.png

async function loadKitchen() {
  //            image                       x     y   scale
  const platforms = [
    new Platform(await prop("platformI"),      128,  624, 4),   // left windowsill (invisible shelf)
    new Platform(await prop("platformI"),      992,  624, 4),   // right windowsill (invisible shelf)
    ...await furniture("Fridge",         401,  444, 4),   // Fridge
    ...await furniture("Cupboard1",      644,  686, 4),   // Cupboard1
    ...await furniture("Cupboard1",      928,  684, 4),   // Cupboard1
    ...await furniture("diningTable",    814,  753, 4),   // diningTable
    ...await furniture("Stove",           84,  684, 4),   // Stove
    ...await furniture("WallShelfLong",  640,  444, 4),   // WallShelfLong
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("cake"),  await prop("cakeB"),           1078,  464, 4,    "food",    50),
    new Prop(await prop("trashcan1"),     await prop("trashcan1A"),       -24,  740, 4,    "metal",   75, "floor"),
    new Prop(await prop("Plant2"),        await prop("Plant2A"),          818,  273, 4,    "metal",   25, "shelf"),
    new Prop(await prop("painting5"),     await prop("painting5A"),       493,  200, 3.99, "paper",   25),
    new Prop(await prop("coffeeMachine"), await prop("coffeeMachineA"),   707,  523, 3.13, "metal",   75, "shelf"),
  ];
  return { name: "Kitchen", background: await loadImage("images/kitchenBackground.png"), platforms, props };
}

async function loadLounge() {
  //            image                       x     y   scale
  const platforms = [
    new Platform(await prop("platformI"),       24,  768, 5.71),   // invisible: the top of TVStand in the background
    ...await furniture("CoatRack",       970,  519, 4),   // CoatRack
    ...await furniture("CatTreePink",   1111,  454, 4),   // CatTreePink
    new Platform(await prop("platformI"),      431,  654, 7.71),   // invisible: the top of SofaGreen in the background
    new Platform(await prop("platformI"),      534,  835, 4.8),   // invisible: the top of the thing you painted in the background
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("TV1"),           await prop("TV1A"),             119,  576, 4,    "crash",  100, "shelf", 4),
    new Prop(await prop("vacuum"),        await prop("vacuumA"),          254,  604, 4,    "metal",   75, "floor"),
    new Prop(await prop("piggybank"),     await prop("piggybankA"),        30,   19, 4,    "crash",  500, "smash", 5),
    new Prop(await prop("dartboard"),  await prop("dartboardB"),       604,  295, 4,    "paper",   50),
  ];
  return { name: "Lounge", background: await loadImage("images/loungeBackground01.png"), platforms, props };
}

async function loadBedroom() {
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("TallBookcaseDark",   14,  478, 4),   // TallBookcaseDark
    ...await furniture("DresserDark",   1035,  683, 4),   // DresserDark
    ...await furniture("Bed",            456,  764, 4.82),   // Bed
    ...await furniture("BeanBag",        122,  833, 4),   // BeanBag
    new Platform(await prop("platformI"),       86,  442, 6.34),   // invisible: the top of the thing you painted in the background
    new Platform(await prop("platformI"),      872,  445, 6.34),   // invisible: the top of the thing you painted in the background
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("mountedFish"),   await prop("mountedFishA"),     567,  248, 4,    "food",    75),
    new Prop(await prop("fishBowl"),      await prop("fishBowlA"),        286,  298, 4,    "crash",   50, "shelf"),
    new Prop(await prop("Plant1"),        await prop("Plant1A"),         1223,  676, 4,    "metal",   25, "floor", 3),
    new Prop(await prop("mug"),           await prop("mugA"),             909,  361, 2.2,  "crash",   25, "shelf"),
    new Prop(await prop("poster"),        await prop("posterA"),         1159,  486, 3.08, "paper",   25),
  ];
  return { name: "Bedroom", background: await loadImage("images/bedroomBackground01.png"), platforms, props };
}

async function loadBathroom() {
  //            image                       x     y   scale
  const platforms = [
    new Platform(await prop("platformI"),      941,  772, 6.29),   // invisible: the top of Bathtub in the background
    ...await furniture("Sink",           600,  659, 4),   // Sink
    ...await furniture("WallShelfLongWhite",  132,  476, 4),   // WallShelfLongWhite
    ...await furniture("WallShelfLongWhite",  912,  476, 4),   // WallShelfLongWhite
    ...await furniture("WashingMachine",   63,  684, 4),   // WashingMachine
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("box"),  await prop("boxB"),             296,  385, 3,    "book",    75),
    new Prop(await prop("Toilet"),        await prop("ToiletA"),          376,  677, 4,    "metal",   25),
    new Prop(await prop("Plant4"),        await prop("Plant4A"),         1054,  252, 4,    "metal",   25, "shelf"),
    new Prop(await prop("clothhang"),     await prop("clothhangA"),       963,  760, 4,    "book",   100),
    new Prop(await prop("vase1"),         await prop("vase1A"),            44,  552, 3,    "crash",   10, "shelf"),
    new Prop(await prop("mirror"),        await prop("mirrorA"),          568,  334, 5.74, "crash",   50),
  ];
  return { name: "Bathroom", background: await loadImage("images/bathroomBackground01.png"), platforms, props };
}

// All four rooms in order, like your backgroundList in gameStates.py.
async function loadAllRooms() {
  return [await loadKitchen(), await loadLounge(), await loadBedroom(), await loadBathroom()];
}

// ---------------- LEVEL 2 ----------------
async function loadGarden() {
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("Barrel",        1194,  729, 4),   // Barrel
    ...await furniture("SunLoungerRed",  420,  709, 5.43),   // SunLoungerRed
    ...await furniture("SunLoungerBlue",  652,  764, 5.32),   // SunLoungerBlue
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("flamingo"),      await prop("flamingoA"),        495,  652, 4,    "crash",   50, "floor"),
    new Prop(await prop("gnome"),         await prop("gnomeA"),          1200,  505, 4,    "crash",   75, "shelf"),
    new Prop(await prop("easel"),         await prop("easelB"),           152,  548, 4,    "paper",   50),
    new Prop(await prop("birdhouse"),  await prop("birdhouseB"),        46,  429, 2.35, "book",    50),
  ];
  return { name: "Garden", background: await loadImage("images/gardenBackground.png"), platforms, props };
}

async function loadPlayArea() {
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("Bench",          904,  722, 4),   // Bench
    ...await furniture("SwingSet",       392,  510, 4),   // SwingSet
    new Platform(await prop("platformI"),       54,  864, 11.49),   // invisible: the top of the thing you painted in the background
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("sunflower"),     await prop("sunflowerA"),      1205,  532, 4,    "crash",   50, "floor"),
    new Prop(await prop("gardenGnome2"),  await prop("gardenGnome2B"),    953,  598, 4,    "crash",   75),
    new Prop(await prop("sandcastle"),    await prop("sandcastleB"),      133,  733, 2.79, "paper",   25),
    new Prop(await prop("birdFeeder"),  await prop("birdFeederB"),      787,  422, 2.72, "food",    50),
  ];
  return { name: "Play Area", background: await loadImage("images/garden02bBackground.png"), platforms, props };
}

async function loadBBQGarden() {
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("Wheelbarrow",     36,  743, 4),   // Wheelbarrow
    ...await furniture("TreeStump",      397,  763, 4),   // TreeStump
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("bbq"),           await prop("bbqA"),            1020,  644, 4,    "metal",  100, "floor"),
    new Prop(await prop("picnicBasket"),  await prop("picnicBasketB"),    516,  772, 4,    "food",    75),
    new Prop(await prop("hoseReel"),      await prop("hoseReelA"),       1219,  734, 3.96, "metal",   50, "floor"),
    new Prop(await prop("windChime"),     await prop("windChimeA"),        89,  413, 2.92, "metal",   50),
    new Prop(await prop("beehive"),       await prop("beehiveB"),        1164,  409, 2.62, "food",   100),
  ];
  return { name: "BBQ Garden", background: await loadImage("images/gardenBackground.png"), platforms, props };
}

async function loadGreenhouse() {
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("PlanterBox",     519,  684, 6.15),   // PlanterBox
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("seedPackets"),   await prop("seedPacketsB"),     919,  796, 4,    "paper",   25),
    new Prop(await prop("birdBath"),      await prop("birdBathA"),       1155,  677, 4.39, "crash",   75, "floor"),
    new Prop(await prop("bicycle"),       await prop("bicycleA"),          17,  575, 6.62, "metal",  150, "floor"),
  ];
  return { name: "Greenhouse", background: await loadImage("images/greenhouseBackground.png"), platforms, props };
}

// Level 2: three gardens and a greenhouse
async function loadLevel2Rooms() {
  return [await loadGarden(), await loadPlayArea(), await loadBBQGarden(), await loadGreenhouse()];
}

// Un-smash everything, ready for a new game.
function fixAllProps(rooms) {
  for (const room of rooms) {
    for (const p of room.props) p.reset();
  }
}
