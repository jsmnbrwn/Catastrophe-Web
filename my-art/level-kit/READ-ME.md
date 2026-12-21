# Making a level in FireAlpaca (or Photoshop)

One file = one room. A level is as many rooms as you like.

1. Make a new picture: **1400 x 1000 pixels**.
2. Get a background in: open one from `backgrounds`, select all (Ctrl+A), copy (Ctrl+C),
   go back to your room and paste (Ctrl+V). It pastes as a new layer. Keep it at the bottom.
3. Do the same with `guide-lines.png` and keep it at the top. Hide it before you save.
4. Copy and paste in things from `furniture` (the cat can stand on these) and `props` (things to break).
   They're already the right size, so **move them but don't resize, rotate or flip them**.
5. Keep **every object on its own layer**. Don't merge them.
6. Name each layer after its file if you can (for example `vase1`): double-click the layer to rename it.
7. Things on the floor stand on the red line. Things on shelves should touch the top of the shelf.

Want a windowsill or something painted into the background to be a shelf? Draw a filled rectangle over it on its own
layer and call the layer `shelf`. It will be invisible in the game.

Save each room in `finished` three times, for example `level2-room1`:

- `.mdp` (FireAlpaca's own file, so you can always edit it again)
- `.psd` (keeps the layers, and tells me where everything goes)
- `.png` (so I can check it looks the same)
