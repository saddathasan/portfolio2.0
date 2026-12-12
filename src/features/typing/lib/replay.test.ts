// Checks that replaying the stored keystroke logs ends on the exact quote.
import { describe, expect, it } from "vitest";
import typing from "@/data/typing/typing.json";
import { advance, correctPrefix, wpmFor } from "./replay";
import type { TypingSnapshot } from "./types";

const snap = typing as unknown as TypingSnapshot;

describe("replay", () => {
	for (const rec of [snap.ghost.early, snap.ghost.late, snap.bestReplay]) {
		it(`race ${rec.n} ends on the quote`, () => {
			const cursor = { buf: [] as string[], next: 0 };
			expect(advance(cursor, rec.ev, Infinity)).toBe(true);
			expect(cursor.buf.join("")).toBe(rec.text);
		});
	}

	it("shows a mistake mid-race, then fixes it", () => {
		const rec = snap.ghost.early;
		const firstDelete = rec.ev.findIndex((e) => e[2] === "-");
		const cursor = { buf: [] as string[], next: 0 };
		advance(cursor, rec.ev, rec.ev[firstDelete - 1][0]);
		expect(correctPrefix(cursor.buf, rec.text)).toBeLessThan(cursor.buf.length);
	});

	it("ghosts share one quote and the best race is the fastest", () => {
		expect(snap.ghost.early.text).toBe(snap.ghost.late.text);
		expect(snap.bestReplay.wpm).toBe(snap.summary.best);
		expect(wpmFor(300, 60000)).toBe(60);
	});
});
