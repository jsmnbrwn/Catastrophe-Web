# Step 11a: connecting the game to Supabase

You do these steps once, in the Supabase website. I've written the hard parts:
- `online/setup.sql`: the database table and its security rules.
- `js/online.js`: the code that signs up, logs in, saves scores and gets the leaderboard.

## 1. Make the table
1. In Supabase, open your project, then **SQL Editor** (on the left) and **New query**.
2. Open `online/setup.sql` in VS Code, copy **all** of it, and paste it in.
3. Press **Run**. It should say *Success. No rows returned*.
4. Check it worked: go to **Table Editor**. You should see a table called `profiles`.

What the SQL makes: one table, `profiles`, with one row per player:

| column | what it holds |
|---|---|
| id | the account's id number (Supabase makes it) |
| username | 3 to 16 letters, numbers or _, and no two the same |
| best_score | the highest score |
| skin | the cat colour you picked |
| unlocked | how many levels you can play |

The rules (RLS) say: **anyone can read** usernames and scores (for the leaderboard), but **you can only change your own** best score, skin and levels. Nobody can change a username or delete anyone.

## 2. Turn off email checking
The game logs in with a **username**, not an email, so Supabase mustn't try to send emails.
1. Go to **Authentication**, then **Sign In / Providers** (it may be under **Settings**).
2. Under **Email**, turn **OFF** "Confirm email". Press **Save**.

(Behind the scenes, `online.js` turns the username `jas` into `jas@players.catastrophe.game`. That address is never emailed.)

## 3. Your key (already done)
I've already put your project URL and your **publishable** key in `js/online.js` (lines 10 and 11).
The publishable key is meant to be in a public website: the RLS rules are what keep the data safe. **Never** put the secret / service_role key in the game.

## 4. Add two script lines to `index.html`
Above your other script lines, add the Supabase library, which comes from the internet:
```html
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```
Then, after the `setup.js` line, add:
```html
  <script src="js/online.js"></script>
```

## 5. Connect when the game starts
In `game.js`, in `start()`, before `requestAnimationFrame(gameLoop);`, add:
```js
  console.log((await online.connect()).message);
```
Press Ctrl+Shift+R and open the console (F12). It should say **Connected**.
If it says **Not set up yet**, the key or the first script line is missing.

Tell me when it says Connected. Next comes **Step 11b**: the sign up and log in screens behind your bowls, with text boxes like your NEA's.
