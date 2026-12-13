# Ashen Sigil

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bioganteng75/ashen-sigil-deckbuilder/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bioganteng75/ashen-sigil-deckbuilder/reward.svg)

An original roguelike deckbuilder that plays offline in a desktop browser.
Climb nine floors of the pyre, draft a deck from embers and iron, read every
enemy's intent, and dethrone the Hollow King — or burn trying.

## Play

Open `game/index.html` in a browser, or serve the folder:

```sh
node serve.ts   # http://localhost:8080
```

No build step, no network requests, no external assets. Mouse/touch first;
keys `1`–`9` play cards and `E` ends the turn.

## The run

- **Branching map** — battles, elites (relics), campfires (heal or upgrade),
  and the Ash Merchant (buy, heal, burn a card), ending at the boss.
- **Card combat** — hand of 5, 3 energy a turn, draw/discard/exhaust piles,
  Block, Strength, Weak, Vulnerable, Poison, and visible enemy intents.
- **Deckbuilding** — 10-card starter, 16-card reward pool (attacks, skills,
  powers), 1-of-3 draft after every win, permanent upgrades, 6 relics.
- **Seeded runs** — one seed string fully determines the map, encounters,
  rewards and shop stock. Share a seed, share the climb.

## Layout

- `game/` — the static game (`index.html`, `src/main.js`, `src/cards.js`,
  `src/enemies.js`, `src/map.js`, `src/style.css`)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — renders of the game itself
- `shots.json` — the screenshot presets used to take them

Built for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed.
