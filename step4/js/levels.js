async function loadLevels() {
  return [
    { name: "Level 1", rooms: await loadAllRooms(), time: 60, target: 1500 },
  ];
}