# Step 6 answers

Have a go first! These are just the blanks.

1. `<script src="js/push.js"></script>`, after `objects.js`
2. `this.type = type;`
3. `if (!prop.broken && prop.type === "smash" && overlaps(box, prop)) {`
4. `this.y = this.startY;` / `this.h = this.image.height * this.scale;` / `this.broken = false;`
   In `fixAllProps`: `for (const p of room.props) p.reset();`
5. `prop.velY += 0.3;` / `prop.y += prop.velY;` / `prop.falling = true;`
   In `updateGame`: `score += pushProps(cat, rooms[roomIndex].props, rooms[roomIndex].platforms);`
6. `else prop.angle -= 2;` / `prop.falling = true;`
   In `pushProps`: `if (prop.type === "floor") points += updateFloorProp(cat, prop);`
