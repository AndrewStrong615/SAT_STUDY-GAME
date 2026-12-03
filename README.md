# SAT Streak

A one-file SAT study game. Answer real SAT questions for points.
Harder questions, faster answers and longer streaks score more, and the longer
your streak, the more epic the world gets: Spark, Flame, Ocean, Storm, Galaxy,
Supernova, Legendary.

**Points.** A right answer earns:

    points = base × streak multiplier × (1 + speed bonus)

- **Base** by difficulty: 150 medium, 200 hard. (Easy questions, worth 100, are
  left out of the game.)
- **Streak multiplier:** ×1.0 at a streak of 0, plus 0.1 for each answer in your
  streak (×2 at 10, ×3 at 20), up to ×5 at 40. It is the × number shown under
  your score, and it is the streak you had going into the question.
- **Speed bonus:** up to +50% for an instant answer, fading evenly to nothing at
  the par time. Par is the real SAT's pace, 95 seconds for Math and 71 for
  Reading & Writing, or the timer length when the timer is on. A slow right
  answer still earns base × streak, and a miss never takes points away.

The result is rounded to the nearest 5. The game itself doesn't spell the
formula out: it shows the points each answer earned, your streak and the
multiplier. `POINTS` near the top of the script holds all of these numbers. Your best score is saved in your browser, and can go on a leaderboard shared across devices (see below).

**The rules.** You start each run with 3 lives, shown as hearts at the top. A
wrong answer (or running out of time) costs a life. It shows you the right
answer and the explanation, then sends you back to the start of the level you
are in: miss at 13 in Ocean and you are back at 10, not at 0. Reaching a new
level gives one life back, and you never hold more than 3. Losing your last life
ends the run and you start again from 0. The end screen shows your accuracy over
the whole run (right answers out of all questions answered). The same count is
shown under the streak number while you play. `LIVES` near the top of the
script sets how many you get.

## Play

Open `index.html` in any browser while you're online. There is nothing to
install or build.

- Tap an answer or press `1`–`4` (or `A`–`D`) to pick it. Nothing is marked until you check it: tap **Check answer** or
  press `Enter`. You can change your pick before then. `Enter` also continues after a miss, and starts a new run from the
  start or end screen.
- Some math questions have no choices: you type the answer (a touch screen gets a number pad). Any correct form
  counts, such as `7/2` or `3.5`, and long decimals follow the SAT's rule: `2/3` can be `.6666`, `.6667` or `0.666`.
- Settings on the start screen: Mixed / Math / Reading & Writing, an optional
  timer (20, 40 or 75 seconds), and sound. Mixed gives an even split: each
  question's section is a coin flip, but neither section can get more than two
  questions ahead of the other in a run.
- Your best score, best streak and highest tier are saved in your browser.

## Where the questions come from

Every question is drawn at random, live, from the public JSON endpoints behind
the College Board
[SAT Suite Question Bank](https://satsuitequestionbank.collegeboard.org/).
There is no built-in question bank.

- A question you have been shown does not come back for 5 rounds. Every 5
  rounds the list of seen questions resets, so any of them can come up again
  (`SEEN_ROUNDS` in the script). Your browser remembers the ids of the
  questions you have seen (only the ids, never the questions).
- Easy questions are left out. Only the ones College Board rates Medium or
  Hard are used (`MIN_DIFFICULTY` in the script; set it to 1 to bring easy
  ones back). The ratings follow the tiers: mostly medium at the start,
  mostly hard from Supernova on.
- Only multiple-choice questions are used, since the game has four buttons.
  Answers stay in A–D order because the explanations refer to the letters.
- The start screen says "Live from College Board" when it's working, with how
  many questions the bank lists and how many you have seen. You need to be
  online.

**If the start screen says it couldn't reach College Board** while you are
online, your browser is blocking the page from calling College Board directly.
The fallback is the small helper in this folder: run `node server.mjs`
(Node.js 18 or newer) and open http://localhost:8080. The game finds the
helper by itself.

The questions are © College Board. Nothing from College Board is stored in
this repo or saved to disk: each question is fetched by your own browser when
it's needed. Use them for your own studying and don't republish them. The
endpoints are undocumented and could change at any time. This game isn't
affiliated with College Board.

## Add your own questions (optional)

`const QUESTIONS = []` near the top of the script is empty. Anything you add
there is used only when College Board can't be reached:

```js
{ id: "my-1", section: "Math", topic: "Algebra", difficulty: 2,
  passage: "Optional short text shown above the question.",
  question: "If 3x = 12, what is x?",
  choices: ["2", "3", "4", "6"],   // always four, in A B C D order
  answer: "C",                      // the correct letter
  explanation: "Divide both sides by 3: x = 4." },
```

`section` must be exactly `"Math"` or `"Reading & Writing"`, and `difficulty`
is 2 (medium) or 3 (hard). Questions marked 1 (easy) are left out.

## How questions are checked

College Board's replies are cleaned up before they are shown:

- Each blank arrives with the word "blank" meant for screen readers. However it
  is written (hidden element, plain element or loose text), a "blank" that
  directly follows a drawn blank is no longer printed.
- Brackets in math written the old `<mfenced>` way are not drawn by current
  browsers, so `(x + 2)(x - 3)` used to show as `x + 2x - 3`. They are
  rewritten so every browser draws them.
- A question is only used when the answer letter, the answer id and the
  explanation all point at the same choice. Anything unclear is skipped, as are
  multiple-choice questions without exactly four choices.
- A typed-answer question is only used when every answer in its key is a plain
  number or fraction, and the explanation agrees where it states the answer.

Open `index.html?selftest` to run made-up sample replies through this code
and see a pass or fail for each. `index.html?debug` lists the kinds of reply the
game could not use (field names only, never the question). The game-over card shows a question number, so
a question that still looks wrong can be reported.

## The shared leaderboard (optional)

One board for everyone who plays, on every phone and laptop. A player picks a
name once on each device; the same name on two devices is the same player, and
the board keeps each player's best run. Only runs finished after the leaderboard
was switched on count.

Scores live in a free Firebase database (Cloud Firestore) that the page talks
to directly, because GitHub Pages can only serve files. To switch it on:

1. Go to <https://console.firebase.google.com>, sign in with a Google account
   and create a project (any name; Google Analytics can stay off).
2. In the left menu open **Build > Firestore Database** and press **Create
   database**. Choose **production mode** and any location.
3. Open the **Rules** tab, replace everything there with the contents of
   [`firestore.rules`](firestore.rules) and press **Publish**.
4. Press the gear icon, open **Project settings** and copy the **Project ID**.
5. Put that ID in `LEADERBOARD.projectId` near the top of the script in
   `index.html`.

With no Project ID there is no leaderboard and the game plays exactly as
before. The ID is not a secret. What protects the board is `firestore.rules`:

- Anyone can read the top of the board and add or raise the score under a
  name. Nobody can lower, rename or delete an entry from the game.
- A name is 2 to 16 letters or numbers. The game also turns away rude names and
  never shows one that got in some other way.
- A score has to be one a real run could reach for the number of right answers
  sent with it. If you change `POINTS` or add tiers, change the same limits in
  `firestore.rules` and publish it again.

These checks stop accidents and casual junk, not a determined cheat: the game
runs in the browser, so a score can't be proven. To remove an entry, open
**Firestore Database > Data > scores** in the Firebase console and delete it.

If the board can't be reached, the game plays on. Your best run waits on the
device and is posted the next time the board answers, and the leaderboard
screen shows the last copy it saved.

## Test tools

- **Highlighter:** select text in a passage or question to mark it yellow. With
  a mouse it is marked as soon as you let go; on a touch screen a Highlight
  button appears next to the selection. Tap a highlight to remove it. The next
  question starts clean.
- **Cross-out:** the ~~ABC~~ button shows a small control beside each choice.
  Use it to cross out choices you have ruled out. A crossed-out choice cannot
  be picked by tap or key; tapping it (or Undo) brings it back.

## Versions

The start screen shows a version number at the bottom (`BUILD` in the script;
raise it with every change). The hosted site lets browsers keep an old copy of
the page for a few minutes, so on the web the page checks for a newer copy of
itself and loads it.

## The Desmos calculator

Math questions show a **Desmos** button. It splits the screen: the Desmos
graphing calculator on one half and the question on the other (side by side on
a laptop, stacked on a phone). It opens when you tap the button, and after
that it stays on: it steps aside on Reading & Writing questions and comes back
on the next math question, until you close it with the ✕.

Out of the box the panel shows the Desmos website in a frame, so there is
nothing to set up. If you would rather have the calculator built into the page,
get a key from <https://www.desmos.com/my-api> and paste it into
`DESMOS_API_KEY` near the top of the script in `index.html`. Desmos is a
separate product; this project is not affiliated with it.

## Add or change tiers

Find `const TIERS = [` in the script. Each tier is one object:

```js
{ name: "Aurora", min: 75,                       // starts at a streak of 75
  colors: { bg: ["#001510", "#003b2f", "#02101f"],  // background gradient
            accent: "#5effc3", accent2: "#9ec5ff",  // UI colors
            glow: "rgba(94,255,195,.7)" },
  bgSpeed: 0.05,                                  // gradient motion (0 = still)
  effects: [{ type: "nebula" }, { type: "stars", count: 250, speed: 0.2 }],
  ui: { burst: true, glowBorder: true },          // also: shake, fireCounter
  difficulty: [0, 0.25, 0.75] },                  // easy / medium / hard odds (easy stays 0)
```

Keep tiers in order of `min`. Available effect types: `float`, `orbs`,
`embers`, `heat`, `bubbles`, `waves`, `rays`, `school`, `rain`, `clouds`,
`lightning`, `stars`, `nebula`, `planet`, `shooting`, `pulse`, `rings`, `aura`,
`godrays`, `confetti`, `fireworks`. To invent a new effect, add an entry to the
`EFFECTS` object with `init`, `update` and `draw` functions, then use its name
in a tier. Milestone messages live in `MILESTONES` right below the tiers.
