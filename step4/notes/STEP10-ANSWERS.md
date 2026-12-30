# Step 10 answers

1. `<script src="js/human.js"></script>` after the `cat.js` line.
   `human = new Human(await loadHumanAnimations());`
2. `human.reset();`
3. `if (timeLeft <= 20 && !human.active) human.arrive(cat);`
4. `if (human.active) human.draw(cat);`
5. `human.x -= HUMAN_SPEED;` and `human.facingLeft = true;`
6. In the `else if` part (walked off the left edge, so you come in on the right): `if (human.active) human.enterRoom(false);`
7. `caught = true;`, and in `resetGame`: `caught = false;`
