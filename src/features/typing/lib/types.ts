/* Shapes of the typing snapshot (src/data/typing/typing.json) and the live /api/typing
   response. Type-only, so the terminal, the page and the Pages Function can share it. */

/** One race: [race no., date in Dhaka time (YYYY-MM-DD), wpm, accuracy %, rank, racers, text id]. */
export type RaceRow = [n: number, date: string, wpm: number, acc: number, rank: number, racers: number, tid: number | string];

/** One keystroke-log edit: [ms since start, position, "+" insert | "-" delete | "$" replace, char]. */
export type ReplayEvent = [ms: number, pos: number, op: string, ch: string];

/** A race replayable from its keystroke log. */
export interface ReplayRecord {
	n: number;
	d: string;
	wpm: number;
	acc: number;
	text: string;
	ev: ReplayEvent[];
}

/** Snapshot race-level numbers, used where the race array is not loaded (terminal). */
export interface TypingSummary {
	races: number;
	first: string;
	last: string;
	best: number;
	bestRace: number;
	bestDate: string;
	avgFirst100: number;
	avgLast100: number;
	acc: number;
	wins: number;
	hours: number;
	chars: number;
	keypresses: number;
	backspaces: number;
	accWpmCorr2021: number;
}

/** One calendar year of races: WPM quantiles plus the keystroke-derived backspace rate. */
export interface YearStats {
	y: number;
	races: number;
	p10: number;
	p25: number;
	med: number;
	p75: number;
	p90: number;
	best: number;
	/** Backspaces per 100 characters; snapshot-only, absent for recomputed years. */
	back?: number | null;
}

/** typing.json: everything /typing needs; see scripts/typing/README.md. */
export interface TypingSnapshot {
	summary: TypingSummary;
	powerLaw: { a: number; b: number; r2: number };
	years: YearStats[];
	keys: { k: string; ms: number; err: number; n: number }[];
	bigrams: { fast: { b: string; ms: number }[]; slow: { b: string; ms: number }[] };
	rhythm: { era: string; median: number; under100: number; bins: number[] }[];
	breaks: { n: number; d: string; gapDays: number; before: number; after: number; kept: number }[];
	warmup: { pos: number; delta: number; n: number }[];
	byHour: { h: number; races: number; wpm: number | null }[];
	withinRace: { seg: number; cps: number }[];
	/** Same quote a year or more apart: [first wpm, latest wpm, first year, latest year]. */
	pairs: [number, number, number, number][];
	ghost: { early: ReplayRecord; late: ReplayRecord };
	races: RaceRow[];
}

/** typing-lite.json: the small slice the terminal loads instead of the race array. */
export interface TypingLite {
	summary: TypingSummary;
	years: YearStats[];
	bestReplay: ReplayRecord;
}

/** Normalised /api/typing response. */
export interface LiveTyping {
	fetchedAt: string;
	profile: { races: number; best: number; recentAvg: number; wins: number } | null;
	races: RaceRow[];
}
