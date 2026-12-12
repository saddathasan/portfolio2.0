/* Rebuilds what was on screen at any moment of a race from its keystroke log. Shared by
   the page's ghost race and the terminal's `replay` so both show the same mistakes. */
import type { ReplayEvent } from "./types";

/** A typed buffer plus how many events of the log have been applied to it. */
export interface ReplayCursor {
	buf: string[];
	next: number;
}

/** Applies every event at or before `ms` to the cursor, in place; true once the log is done. */
export function advance(cursor: ReplayCursor, events: ReplayEvent[], ms: number): boolean {
	while (cursor.next < events.length && events[cursor.next][0] <= ms) {
		const [, pos, op, ch] = events[cursor.next++];
		if (op === "+") cursor.buf.splice(pos, 0, ch);
		else if (op === "-") cursor.buf.splice(pos, 1);
		else cursor.buf[pos] = ch;
	}
	return cursor.next >= events.length;
}

/** Length of the correct prefix: the progress a race counts. */
export function correctPrefix(buf: string[], text: string): number {
	let i = 0;
	while (i < buf.length && buf[i] === text[i]) i++;
	return i;
}

/** Words per minute for `chars` characters in `ms`, using the standard five-character word. */
export const wpmFor = (chars: number, ms: number) => (ms > 0 ? chars / 5 / (ms / 60000) : 0);

/** Duration of a replay: the time of its last event. */
export const replayLength = (events: ReplayEvent[]) => events.length ? events[events.length - 1][0] : 0;
