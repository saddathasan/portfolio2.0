# Typing data

`build_typing.py` turns my TypeRacer race-history export into
`src/data/typing/typing.json`, the snapshot behind the `/typing` page and the
terminal's `typing.md` and `replay`. It needs only Python 3.10+ (stdlib).

## Refresh from a new export

1. On TypeRacer, export the full race history (Settings, Data export). You get
   one CSV per 1,000 races, keystroke logs included.
2. Keep the CSVs outside this repo. They hold every keystroke and are never
   committed.
3. From the repo root:

   ```sh
   python3 -I scripts/typing/build_typing.py /path/to/csv-folder
   ```

4. Check the printed numbers against the page copy. Race-level numbers
   (averages, bests, wins, the 52 WPM crossing) are computed in the browser and
   follow the data. Keystroke chapters quote a few numbers in prose (backspaces
   per year, rhythm medians, break range, findings); if those moved, update the
   chapter text in `src/features/typing/components/`.
5. Commit the new `typing.json`.

## What is in the JSON

- `races`: one row per race, `[race no., date (Dhaka), wpm, accuracy %, rank, racers, text id]`.
  The page appends newer races from `/api/typing` and recomputes race-level stats.
- `summary`, `years`: race-level numbers for the terminal, which does not load `races`.
- Keystroke aggregates, fixed until the next export: `keys`, `bigrams`, `rhythm`,
  `years[].back`, `breaks`, `warmup`, `withinRace`, `byHour`, `pairs` (same quote a
  year or more apart), `ghost` (races 358 and 7451) and `bestReplay` (the fastest race),
  both as edit events `[ms, position, op, char]`.
