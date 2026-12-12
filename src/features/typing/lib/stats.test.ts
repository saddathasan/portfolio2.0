// Checks the race-level stats against the build script's own numbers and the page copy.
import { describe, expect, it } from "vitest";
import typing from "@/data/typing/typing.json";
import { crossing, heroNumbers, mergeRaces, personalBestSteps, rolling50, weeklyCells, yearlyQuantiles } from "./stats";
import type { RaceRow, TypingSnapshot } from "./types";

const snap = typing as unknown as TypingSnapshot;
const races = snap.races;

describe("typing stats on the snapshot", () => {
	it("reproduces the build script's summary", () => {
		const h = heroNumbers(races);
		expect(h).toMatchObject({
			races: snap.summary.races,
			best: snap.summary.best,
			bestRace: snap.summary.bestRace,
			wins: snap.summary.wins,
		});
		expect(h.first100).toBeCloseTo(snap.summary.avgFirst100, 1);
		expect(h.last100).toBeCloseTo(snap.summary.avgLast100, 1);
		expect(h.acc).toBeCloseTo(snap.summary.acc, 1);
	});

	it("reproduces the build script's yearly quantiles", () => {
		const strip = ({ back: _back, ...y }: TypingSnapshot["years"][number]) => y;
		expect(yearlyQuantiles(races)).toEqual(snap.years.map(strip));
	});

	it("matches the climb copy: past 52 WPM at race 2,148, for good from 2,715", () => {
		expect(crossing(races, rolling50(races), 52)).toEqual({ first: 2148, stable: 2715 });
	});

	it("shapes personal bests as steps ending at the last race", () => {
		const steps = personalBestSteps(races);
		expect(steps[steps.length - 1]).toEqual({ n: races[races.length - 1][0], wpm: snap.summary.best });
		for (let i = 0; i < steps.length; i += 2) expect(steps[i].wpm).toBe(steps[i + 1].wpm);
	});

	it("counts every race exactly once in the weekly calendar", () => {
		const cells = weeklyCells(races);
		expect(cells.reduce((s, c) => s + c.c, 0)).toBe(races.length);
		expect(Math.max(...cells.map((c) => c.w))).toBeLessThanOrEqual(52);
	});
});

describe("mergeRaces", () => {
	const base: RaceRow[] = [
		[1, "2026-01-01", 50, 95, 1, 2, 1],
		[2, "2026-01-02", 60, 96, 2, 2, 2],
	];

	it("appends only races newer than the snapshot, in order", () => {
		const live: RaceRow[] = [
			[4, "2026-01-04", 70, 97, 1, 3, 4],
			[2, "2026-01-02", 60, 96, 2, 2, 2],
			[3, "2026-01-03", 65, 97, 1, 1, 3],
		];
		expect(mergeRaces(base, live).map((r) => r[0])).toEqual([1, 2, 3, 4]);
	});

	it("returns the base array untouched when nothing is new", () => {
		expect(mergeRaces(base, [])).toBe(base);
	});

	it("feeds new races into the hero numbers", () => {
		const h = heroNumbers(mergeRaces(base, [[3, "2026-01-03", 90, 100, 1, 4, 3]]));
		expect(h).toMatchObject({ races: 3, best: 90, bestRace: 3, wins: 2 });
	});
});
