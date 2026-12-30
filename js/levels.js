// Each level: its rooms, time limit in seconds, and the score needed to unlock the next one.
async function loadLevels() {
  const [house, garden] = await Promise.all([loadHouseRooms(), loadGardenRooms()]);
  return [
    { name: "Level 1", rooms: house,  time: 30, target: 500 },
    { name: "Level 2", rooms: garden, time: 30, target: 750 },
  ];
}
