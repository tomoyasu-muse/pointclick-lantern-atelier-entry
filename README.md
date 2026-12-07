# The Lantern Atelier

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tomoyasu-muse/pointclick-lantern-atelier-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tomoyasu-muse/pointclick-lantern-atelier-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Mira, a young lantern-maker, has one evening to relight the town's festival
lanterns before dusk. Explore three painted scenes — the atelier, the garden
courtyard, and the riverside shrine — talk to Old Tobin (who remembers what
you have done), and solve the story's own puzzles: find the brass key, open
the cabinet, gather oil, a wick and amber glass, and light your lantern in
the right order. A wrong combination wastes a fumble, not the game; dusk
gives you ten minutes, and a fallen dusk can always be tried again.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Mouse: click to walk, click hotspots to act. Verbs — Walk, Look, Take, Use,
Talk — in the bar above the inventory, or keys 1–5; right-click cycles verbs.
Click an inventory item to hold it, then click a thing to use it, or click
another item to combine them. `P` / `Esc` pauses, `R` restarts, `M` mutes.

## How it is built

Plain static files under `game/` — no libraries, no network, all art drawn
in code on canvas, all sound synthesised with WebAudio. The source is split
into small modules with one job each: `config`, `state`, `hotspots`,
`dialogue`, `inventory`, `puzzles`, `audio`, `render`, `input`, `shots`,
`main`.

`main.ts` hands the game in the way the kit describes: it copies `game/`
and `screenshots/` to `/output` and writes `/output/dossier.json`.

## License

MIT — see [LICENSE](LICENSE).
