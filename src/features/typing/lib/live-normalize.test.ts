// Checks the /api/typing normaliser and refresh throttle against TypeRacer's real shapes.
import { describe, expect, it } from "vitest";
import { FRESH_INTERVAL_MS, dhakaDate, freshAllowed, normaliseGames, normaliseProfile } from "./live-normalize";

const game = { tid: 4740096, sl: "L5", wpm: 74.92, pts: 44.95, gn: 7689, t: 1797006448.373, r: 1, np: 5, m: "multiplayer", ac: 0.99 };

describe("normaliseGames", () => {
	it("maps a /games row onto the snapshot's race row", () => {
		expect(normaliseGames([game])).toEqual([[7689, "2026-12-11", 74.9, 99, 1, 5, 4740096]]);
	});

	it("sorts by race number and drops malformed rows", () => {
		const rows = normaliseGames([game, { ...game, gn: 7690 }, { ...game, gn: 7600 }, { ...game, wpm: "fast" }, null]);
		expect(rows.map((r) => r[0])).toEqual([7600, 7689, 7690]);
	});

	it("returns nothing for a non-array body", () => {
		expect(normaliseGames({ error: "nope" })).toEqual([]);
	});

	it("uses Dhaka dates (UTC+6)", () => {
		expect(dhakaDate(Date.UTC(2026, 0, 1, 19) / 1000)).toBe("2026-01-02");
	});
});

describe("normaliseProfile", () => {
	it("reads totals from tstats", () => {
		const user = { tstats: { cg: 7689, bestGameWpm: 99.2257, recentAvgWpm: 60.528, gamesWon: 1449 } };
		expect(normaliseProfile(user)).toEqual({ races: 7689, best: 99.2, recentAvg: 60.5, wins: 1449 });
	});

	it("returns null for an unexpected shape", () => {
		expect(normaliseProfile({})).toBeNull();
		expect(normaliseProfile(null)).toBeNull();
	});
});

describe("freshAllowed", () => {
	it("allows the first refresh and throttles repeats inside five minutes", () => {
		expect(freshAllowed(null, 1000)).toBe(true);
		expect(freshAllowed(1000, 1000 + FRESH_INTERVAL_MS - 1)).toBe(false);
		expect(freshAllowed(1000, 1000 + FRESH_INTERVAL_MS)).toBe(true);
		expect(freshAllowed(Number.NaN, 1000)).toBe(true);
	});
});
