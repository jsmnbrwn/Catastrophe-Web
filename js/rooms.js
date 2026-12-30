// Room layouts for each level.
// A room is { name, background, platforms, props }. Positions are in canvas pixels.
// platformI is an invisible platform, used for surfaces painted into the background.

const prop = (name) => loadImage("props/" + name + ".png");

async function loadKitchen() {
  ["platformI", "Fridge", "Cupboard1", "diningTable", "Stove", "WallShelfLong", "cake", "cakeB", "trashcan1", "trashcan1A", "Plant2", "Plant2A", "painting5", "painting5A", "coffeeMachine", "coffeeMachineA"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    new Platform(await prop("platformI"),      128,  624, 4),   // left windowsill
    new Platform(await prop("platformI"),      992,  624, 4),   // right windowsill
    ...await furniture("Fridge",         401,  444, 4),
    ...await furniture("Cupboard1",      644,  686, 4),
    ...await furniture("Cupboard1",      928,  684, 4),
    ...await furniture("diningTable",    814,  753, 4),
    ...await furniture("Stove",           84,  684, 4),
    ...await furniture("WallShelfLong",  640,  444, 4),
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
  ["platformI", "CoatRack", "CatTreePink", "TV1", "TV1A", "vacuum", "vacuumA", "piggybank", "piggybankA", "dartboard", "dartboardB"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    new Platform(await prop("platformI"),       24,  768, 5.71),   // top of the TVStand in the background art
    ...await furniture("CoatRack",       970,  519, 4),
    ...await furniture("CatTreePink",   1111,  454, 4),
    new Platform(await prop("platformI"),      431,  654, 7.71),   // top of the SofaGreen in the background art
    new Platform(await prop("platformI"),      534,  835, 4.8),   // surface in the background art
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
  ["TallBookcaseDark", "DresserDark", "Bed", "BeanBag", "platformI", "mountedFish", "mountedFishA", "fishBowl", "fishBowlA", "Plant1", "Plant1A", "mug", "mugA", "poster", "posterA"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("TallBookcaseDark",   14,  478, 4),
    ...await furniture("DresserDark",   1035,  683, 4),
    ...await furniture("Bed",            456,  764, 4.82),
    ...await furniture("BeanBag",        122,  833, 4),
    new Platform(await prop("platformI"),       86,  442, 6.34),   // surface in the background art
    new Platform(await prop("platformI"),      872,  445, 6.34),   // surface in the background art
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
  ["platformI", "Sink", "WallShelfLongWhite", "WashingMachine", "box", "boxB", "Toilet", "ToiletA", "Plant4", "Plant4A", "clothhang", "clothhangA", "vase1", "vase1A", "mirror", "mirrorA"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    new Platform(await prop("platformI"),      941,  772, 6.29),   // top of the Bathtub in the background art
    ...await furniture("Sink",           600,  659, 4),
    ...await furniture("WallShelfLongWhite",  132,  476, 4),
    ...await furniture("WallShelfLongWhite",  912,  476, 4),
    ...await furniture("WashingMachine",   63,  684, 4),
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

// ---------- Level 1: the house ----------
async function loadHouseRooms() {
  return Promise.all([loadKitchen(), loadLounge(), loadBedroom(), loadBathroom()]);
}

// ---------- Level 2: the garden ----------

async function loadGarden() {
  ["Barrel", "SunLoungerRed", "SunLoungerBlue", "flamingo", "flamingoA", "gnome", "gnomeA", "easel", "easelB", "birdhouse", "birdhouseB"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("Barrel",        1194,  729, 4),
    ...await furniture("SunLoungerRed",  420,  709, 5.43),
    ...await furniture("SunLoungerBlue",  652,  764, 5.32),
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
  ["Bench", "SwingSet", "platformI", "sunflower", "sunflowerA", "gardenGnome2", "gardenGnome2B", "sandcastle", "sandcastleB", "birdFeeder", "birdFeederB"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("Bench",          904,  722, 4),
    ...await furniture("SwingSet",       392,  510, 4),
    new Platform(await prop("platformI"),       54,  864, 11.49),   // surface in the background art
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
  ["Wheelbarrow", "TreeStump", "bbq", "bbqA", "picnicBasket", "picnicBasketB", "hoseReel", "hoseReelA", "windChime", "windChimeA", "beehive", "beehiveB"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("Wheelbarrow",     36,  743, 4),
    ...await furniture("TreeStump",      397,  763, 4),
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
  ["PlanterBox", "seedPackets", "seedPacketsB", "birdBath", "birdBathA", "bicycle", "bicycleA"].forEach(prop);   // start all downloads at once
  //            image                       x     y   scale
  const platforms = [
    ...await furniture("PlanterBox",     519,  684, 6.15),
  ];
  //        image                       broken image                  x     y   scale  sound   points  type   weight
  const props = [
    new Prop(await prop("seedPackets"),   await prop("seedPacketsB"),     919,  796, 4,    "paper",   25),
    new Prop(await prop("birdBath"),      await prop("birdBathA"),       1155,  677, 4.39, "crash",   75, "floor"),
    new Prop(await prop("bicycle"),       await prop("bicycleA"),          17,  575, 6.62, "metal",  150, "floor"),
  ];
  return { name: "Greenhouse", background: await loadImage("images/greenhouseBackground.png"), platforms, props };
}

async function loadGardenRooms() {
  return Promise.all([loadGarden(), loadPlayArea(), loadBBQGarden(), loadGreenhouse()]);
}

// Restores every prop for a new game.
function fixAllProps(rooms) {
  for (const room of rooms) {
    for (const p of room.props) p.reset();
  }
}
