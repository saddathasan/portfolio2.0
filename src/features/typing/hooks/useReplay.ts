/* Replay engine: plays a keystroke log against the wall clock, one frame at a time.
   Used by the ghost race lanes on /typing and by the terminal's `replay`. */
import { useCallback, useEffect, useRef, useState } from "react";
import { advance, replayLength, type ReplayCursor } from "../lib/replay";
import type { ReplayEvent } from "../lib/types";

/** What a replay shows at the current frame. */
export interface ReplayFrame {
	typed: string;
	ms: number;
	done: boolean;
}

const EMPTY: ReplayFrame = { typed: "", ms: 0, done: false };

/** Plays `events` at real speed after `start()`; `finish()` jumps to the end (reduced motion);
    `pause()`/`resume()` hold the clock, e.g. while the replay is scrolled off-screen. */
export function useReplay(events: ReplayEvent[]) {
	const [frame, setFrame] = useState<ReplayFrame>(EMPTY);
	const raf = useRef(0);
	// Clock state lives in a ref: frames read and advance it without re-rendering.
	const clock = useRef<{ cursor: ReplayCursor; t0: number; pausedAt: number | null } | null>(null);

	const stop = useCallback(() => cancelAnimationFrame(raf.current), []);

	const loop = useCallback(() => {
		const end = replayLength(events);
		let shownTenth = -1;
		let shownNext = -1;
		const tick = (now: number) => {
			const c = clock.current;
			if (!c) return;
			const ms = Math.min(now - c.t0, end);
			const done = advance(c.cursor, events, ms);
			// Re-render only when the text changed or the 0.1 s readout ticks over, not every frame.
			const tenth = Math.floor(ms / 100);
			if (done || tenth !== shownTenth || c.cursor.next !== shownNext) {
				setFrame({ typed: c.cursor.buf.join(""), ms, done });
				shownTenth = tenth;
				shownNext = c.cursor.next;
			}
			if (!done) raf.current = requestAnimationFrame(tick);
		};
		raf.current = requestAnimationFrame(tick);
	}, [events]);

	const start = useCallback(() => {
		stop();
		clock.current = { cursor: { buf: [], next: 0 }, t0: performance.now(), pausedAt: null };
		loop();
	}, [loop, stop]);

	const pause = useCallback(() => {
		const c = clock.current;
		if (!c || c.pausedAt !== null) return;
		stop();
		c.pausedAt = performance.now();
	}, [stop]);

	const resume = useCallback(() => {
		const c = clock.current;
		if (!c || c.pausedAt === null) return;
		c.t0 += performance.now() - c.pausedAt;
		c.pausedAt = null;
		loop();
	}, [loop]);

	const finish = useCallback(() => {
		stop();
		const cursor = { buf: [] as string[], next: 0 };
		advance(cursor, events, Infinity);
		clock.current = null;
		setFrame({ typed: cursor.buf.join(""), ms: replayLength(events), done: true });
	}, [events, stop]);

	const reset = useCallback(() => {
		stop();
		clock.current = null;
		setFrame(EMPTY);
	}, [stop]);

	useEffect(() => stop, [stop]);

	return { ...frame, start, finish, reset, pause, resume };
}
