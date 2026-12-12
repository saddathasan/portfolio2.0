# Typing data

`build_typing.py` turns my TypeRacer race-history export into two files in
`src/data/typing/`: `typing.json`, the snapshot behind the `/typing` page, and
`typing-lite.json` (summary, years and the best race), which the terminal's
`typing.md` and `replay` load so the race array stays out of the terminal
bundle. It needs only Python 3.10+ (stdlib).

## Refresh from a new export

1. Export the full race history from TypeRacer. It comes as one CSV per 1,000
   races, keystroke logs included.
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
5. Commit both JSON files.

## What is in the JSON

- `races`: one row per race, `[race no., date (Dhaka), wpm, accuracy %, rank, racers, text id]`.
  The page appends newer races from `/api/typing` and recomputes race-level stats.
- `summary`, `years`: race-level numbers, also in `typing-lite.json` for the terminal.
- Keystroke aggregates, fixed until the next export: `keys`, `bigrams`, `rhythm`,
  `years[].back`, `breaks`, `warmup`, `withinRace`, `byHour`, `pairs` (same quote a
  year or more apart), `ghost` (races 358 and 7451), and in `typing-lite.json`
  `bestReplay` (the fastest race). Replays are edit events `[ms, position, op, char]`.
