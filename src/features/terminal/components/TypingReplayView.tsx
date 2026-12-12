/* Terminal output for `replay`: my fastest race typing itself out at real speed,
   wrong keys highlighted until they are fixed, then the race's numbers. */
import { useEffect } from "react";
import { useReplay } from "@/features/typing/hooks/useReplay";
import type { ReplayRecord } from "@/features/typing/lib/types";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

/** Payload of the `replay` command. */
export interface TypingReplayPayload {
	displayType: "typing-replay";
	record: ReplayRecord;
}

/** Animates one keystroke log inside the scrollback; reduced motion shows the finished race. */
export function TypingReplayView({ data }: { data: TypingReplayPayload }) {
	const { record } = data;
	const replay = useReplay(record.ev);
	const reduce = usePrefersReducedMotion();
	const { start, finish } = replay;

	useEffect(() => {
		if (reduce) finish();
		else start();
	}, [reduce, start, finish]);

	return (
		<div className="mb-4 max-w-2xl">
			<div className="text-gray-500">
				Race {record.n.toLocaleString("en")} · {record.d} · real speed
			</div>
			<div className="mt-2 whitespace-pre-wrap break-words text-gray-100">
				{[...replay.typed].map((c, i) =>
					c === record.text[i] ? (
						c
					) : (
						<span key={i} className="bg-red-500/30 text-red-300 underline">
							{c === " " ? "·" : c}
						</span>
					),
				)}
				{replay.done ? null : <span className="text-emerald-400">▌</span>}
			</div>
			<div className="mt-2 tabular-nums text-gray-400">
				{replay.done
					? `${record.wpm} WPM · ${record.acc}% accuracy · ${(replay.ms / 1000).toFixed(1)} s`
					: `${(replay.ms / 1000).toFixed(1)} s`}
			</div>
		</div>
	);
}
