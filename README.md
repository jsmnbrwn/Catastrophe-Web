# CATastrophe

A pixel-art browser game where you play a cat causing as much chaos as possible before the humans get home.

**Play it here: https://jsmnbrwn.github.io/Catastrophe-Web/**

## About

Run between rooms, jump onto furniture and wreck everything you can before the timer runs out. Knock things off shelves, tip over bins and bicycles, and swipe at anything breakable. Each item is worth points. Reach the target score to unlock the next level.

With 20 seconds left, the owner comes home and chases you from room to room. If they catch you, the game ends.

- **Levels:** a house (kitchen, lounge, bedroom and bathroom) and a garden (a lawn, play area, BBQ patio and greenhouse), unlocked in order
- **Skins:** six cats to unlock by beating best-score targets
- **Accounts and leaderboard:** online accounts and a global high-score table, built on Supabase (in progress)

## Controls

| Key | Action |
| --- | --- |
| A / D | Walk left / right |
| Left Shift | Sprint (uses stamina) |
| Space | Jump |
| S | Drop down through a platform |
| Q / E | Push something left / right |
| Mouse click | Swipe |
| Esc | Leave a menu screen |

Sprinting, jumping and pushing all use stamina. If it runs out, the cat has to rest before it can sprint or jump again.

## Running locally

The game is plain HTML, CSS and JavaScript with no build step. Browsers block some features on `file://` pages, so serve the folder with any local web server, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000. VS Code's Live Server extension also works.

## Project structure

```
index.html            page and script order
js/
  setup.js            canvas, constants, image loading
  input.js            keyboard and mouse
  cat.js              the player
  human.js            the chasing human
  objects.js          platforms, props, landing, smashing, pushing
  push.js             tipping and falling helpers
  furnitureSurfaces.js  standable surfaces for each furniture image
  rooms.js            room layouts
  levels.js           level list, time limits and targets
  menu.js             buttons, menu images, title-screen cats
  customize.js        skin selection and saved progress
  online.js           accounts and leaderboard (Supabase)
  game.js             screens, game loop and start-up
images/               backgrounds and menu art
props/                furniture and breakable items
sprites/              cat and human animation frames
music/                sound effects
supabase/setup.sql    database schema and security policies
```

## Online features

Accounts use [Supabase](https://supabase.com). `supabase/setup.sql` creates a `profiles` table with row-level security: anyone can read usernames and scores for the leaderboard, and players can only update their own row. The key in `js/online.js` is the public "publishable" key, which is designed to be used in client-side code.

## Credits

A web remake of my A-level Computer Science project, originally written in Python with Pygame.
