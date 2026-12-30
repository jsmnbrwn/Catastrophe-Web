async function loadLevels() {
  return [
    { name: "Level 1", rooms: await loadAllRooms(), time: 30, target: 500 },
    { name: "Level 2", rooms: await loadLevel2Rooms(), time: 30, target: 750 },

  ];
}

