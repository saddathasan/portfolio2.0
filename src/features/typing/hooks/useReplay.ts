/* Replay engine: plays a keystroke log against the wall clock, one frame at a time.
   Used by the ghost race lanes on /typing and by the terminal's `replay`. */
import { useCallback, useEffect, useRef, useState } from "react";
import { advance, replayLength } from "../lib/replay";
import type { ReplayEvent } from "../lib/types";

/** What a replay shows at the current frame. */
export interface ReplayFrame {
	typed: string;
	ms: number;
	done: boolean;
}

const EMPTY: ReplayFrame = { typed: "", ms: 0, done: false };

/** Plays `events` at real speed after `start()`; `finish()` jumps to the end (reduced motion). */
export function useReplay(events: ReplayEvent[]) {
	const [frame, setFrame] = useState<ReplayFrame>(EMPTY);
	const raf = useRef(0);

	const stop = useCallback(() => cancelAnimationFrame(raf.current), []);

	const start = useCallback(() => {
		stop();
		const cursor = { buf: [] as string[], next: 0 };
		const end = replayLength(events);
		const t0 = performance.now();
		const tick = (now: number) => {
			const done = advance(cursor, events, now - t0);
			setFrame({ typed: cursor.buf.join(""), ms: Math.min(now - t0, end), done });
			if (!done) raf.current = requestAnimationFrame(tick);
		};
		raf.current = requestAnimationFrame(tick);
	}, [events, stop]);

	const finish = useCallback(() => {
		stop();
		const cursor = { buf: [] as string[], next: 0 };
		advance(cursor, events, Infinity);
		setFrame({ typed: cursor.buf.join(""), ms: replayLength(events), done: true });
	}, [events, stop]);

	const reset = useCallback(() => {
		stop();
		setFrame(EMPTY);
	}, [stop]);

	useEffect(() => stop, [stop]);

	return { ...frame, start, finish, reset };
}
