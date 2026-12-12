/* Race-level statistics for the typing page, computed from race rows so they hold for
   the snapshot alone and for the snapshot merged with live races from /api/typing. */
import type { RaceRow, YearStats } from "./types";

const round1 = (x: number) => Math.round(x * 10) / 10;
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Base races plus live races newer than the last base race, in race order. */
export function mergeRaces(base: RaceRow[], live: RaceRow[]): RaceRow[] {
	const last = base.length ? base[base.length - 1][0] : 0;
	const fresh = live.filter((r) => r[0] > last).sort((a, b) => a[0] - b[0]);
	return fresh.length ? [...base, ...fresh] : base;
}

/** Average of the last 50 races at each race (fewer while under 50), unrounded. */
export function rolling50(races: RaceRow[]): number[] {
	const out: number[] = [];
	let sum = 0;
	races.forEach((r, i) => {
		sum += r[2] - (i >= 50 ? races[i - 50][2] : 0);
		out.push(sum / Math.min(i + 1, 50));
	});
	return out;
}

/** Personal-best line already shaped as steps: each best holds flat until the next one. */
export function personalBestSteps(races: RaceRow[]): { n: number; wpm: number }[] {
	const bests: { n: number; wpm: number }[] = [];
	for (const [n, , wpm] of races) if (wpm > (bests.length ? bests[bests.length - 1].wpm : 0)) bests.push({ n, wpm });
	const last = races.length ? races[races.length - 1][0] : 0;
	return bests.flatMap((b, i) => [b, { n: bests[i + 1]?.n ?? last, wpm: b.wpm }]);
}

/** WPM quantiles per calendar year, using the build script's nearest-rank rule. */
export function yearlyQuantiles(races: RaceRow[]): YearStats[] {
	const byYear = new Map<number, number[]>();
	for (const r of races) {
		const y = Number(r[1].slice(0, 4));
		const list = byYear.get(y);
		if (list) list.push(r[2]);
		else byYear.set(y, [r[2]]);
	}
	return [...byYear]
		.sort((a, b) => a[0] - b[0])
		.map(([y, list]) => {
			const w = [...list].sort((a, b) => a - b);
			const q = (p: number) => w[Math.min(w.length - 1, Math.floor(p * w.length))];
			return { y, races: w.length, p10: q(0.1), p25: q(0.25), med: q(0.5), p75: q(0.75), p90: q(0.9), best: w[w.length - 1] };
		});
}

/** Race counts per (year, week of year); week 52 absorbs the last day or two of December. */
export function weeklyCells(races: RaceRow[]): { y: number; w: number; c: number }[] {
	const counts = new Map<string, number>();
	for (const r of races) {
		const d = new Date(`${r[1]}T00:00:00Z`);
		const y = d.getUTCFullYear();
		const w = Math.min(52, Math.floor((d.getTime() - Date.UTC(y, 0, 1)) / 864e5 / 7));
		counts.set(`${y}-${w}`, (counts.get(`${y}-${w}`) ?? 0) + 1);
	}
	return [...counts]
		.map(([k, c]) => {
			const [y, w] = k.split("-").map(Number);
			return { y, w, c };
		})
		.sort((a, b) => a.y - b.y || a.w - b.w);
}

/** Headline numbers for the hero: start vs now, best race, accuracy, races and wins. */
export function heroNumbers(races: RaceRow[]) {
	const wpm = races.map((r) => r[2]);
	const best = races.reduce((b, r) => (r[2] > b[2] ? r : b), races[0]);
	return {
		races: races.length,
		first100: round1(mean(wpm.slice(0, 100))),
		last100: round1(mean(wpm.slice(-100))),
		best: best[2],
		bestRace: best[0],
		bestDate: best[1],
		acc: round1(mean(races.map((r) => r[3]))),
		// A "win" needs someone to beat: solo races report rank 1 of 1.
		wins: races.filter((r) => r[4] === 1 && r[5] > 1).length,
	};
}

/** When the 50-race average first passed `wpm`, and the race after its last dip below. */
export function crossing(races: RaceRow[], avg: number[], wpm: number): { first: number | null; stable: number | null } {
	let first: number | null = null;
	let lastBelow = -1;
	avg.forEach((a, i) => {
		if (a > wpm) first ??= races[i][0];
		else lastBelow = i;
	});
	return { first, stable: lastBelow + 1 < races.length ? races[lastBelow + 1][0] : null };
}
