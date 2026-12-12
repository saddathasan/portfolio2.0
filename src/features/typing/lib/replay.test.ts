// Checks that replaying the stored keystroke logs ends on the exact quote.
import { describe, expect, it } from "vitest";
import typing from "@/data/typing/typing.json";
import lite from "@/data/typing/typing-lite.json";
import { advance, correctPrefix, wpmFor } from "./replay";
import type { TypingLite, TypingSnapshot } from "./types";

const snap = typing as unknown as TypingSnapshot;
const { bestReplay, summary } = lite as unknown as TypingLite;

describe("replay", () => {
	for (const rec of [snap.ghost.early, snap.ghost.late, bestReplay]) {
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
		expect(bestReplay.wpm).toBe(summary.best);
		expect(summary).toEqual(snap.summary);
		expect(wpmFor(300, 60000)).toBe(60);
	});
});
