// Each level: its rooms, time limit in seconds, and the score needed to unlock the next one.
async function loadLevels() {
  return [
    { name: "Level 1", rooms: await loadHouseRooms(),  time: 30, target: 500 },
    { name: "Level 2", rooms: await loadGardenRooms(), time: 30, target: 750 },
  ];
}
