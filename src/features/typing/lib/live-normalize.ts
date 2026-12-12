/* Turns TypeRacer's public /games and /users JSON into the small LiveTyping shape. Pure and
   import-free (relative type import only) so the Pages Function can bundle it as is. */
import type { LiveTyping, RaceRow } from "./types";

/** Minimum gap between two `?fresh=1` upstream fetches. */
export const FRESH_INTERVAL_MS = 5 * 60 * 1000;

const DHAKA_MS = 6 * 3600 * 1000;
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const round1 = (x: number) => Math.round(x * 10) / 10;

/** Calendar date in Dhaka time for an epoch in seconds, matching the snapshot's dates. */
export const dhakaDate = (epochSeconds: number) => new Date(epochSeconds * 1000 + DHAKA_MS).toISOString().slice(0, 10);

/** /games rows -> race rows in race order; rows missing a field are dropped, not guessed. */
export function normaliseGames(games: unknown): RaceRow[] {
	if (!Array.isArray(games)) return [];
	const rows: RaceRow[] = [];
	for (const g of games as Record<string, unknown>[]) {
		const [n, t, wpm, ac, r, np] = [g?.gn, g?.t, g?.wpm, g?.ac, g?.r, g?.np].map(num);
		if (n === null || t === null || wpm === null || ac === null || r === null || np === null) continue;
		const tid = typeof g.tid === "number" || typeof g.tid === "string" ? g.tid : "";
		rows.push([n, dhakaDate(t), round1(wpm), round1(ac * 100), r, np, tid]);
	}
	return rows.sort((a, b) => a[0] - b[0]);
}

/** /users payload -> profile totals, or null when the shape is not what we expect. */
export function normaliseProfile(user: unknown): LiveTyping["profile"] {
	const s = (user as { tstats?: Record<string, unknown> } | null)?.tstats;
	const races = num(s?.cg), best = num(s?.bestGameWpm), recentAvg = num(s?.recentAvgWpm), wins = num(s?.gamesWon);
	if (races === null || best === null || recentAvg === null || wins === null) return null;
	return { races, best: round1(best), recentAvg: round1(recentAvg), wins };
}

/** Whether a forced refresh may hit TypeRacer again, given when the last one did. */
export const freshAllowed = (lastFreshMs: number | null, nowMs: number) =>
	lastFreshMs === null || !Number.isFinite(lastFreshMs) || nowMs - lastFreshMs >= FRESH_INTERVAL_MS;
