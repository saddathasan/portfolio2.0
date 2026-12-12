/* Chapter 01: the same quote typed in 2018 and in 2023, replayed side by side from the
   keystroke logs at real speed, plus a mode where the visitor races both. */
import { useEffect, useRef, useState } from "react";
import { useInView } from "../hooks/useInView";
import { useReplay } from "../hooks/useReplay";
import { formatNumber, monthYear, snapshot } from "../lib/data";
import { reducedMotion } from "../lib/motion";
import { Chapter } from "./Chapter";
import { Lane } from "./Lane";

const { early, late } = snapshot.ghost;
const TEXT = late.text;

interface You {
	typed: string;
	startedAt: number;
	ms: number;
}

/** Two ghost lanes that play once on first view, a Replay button, and "Race us yourself". */
export function GhostRace() {
	const [ref, inView] = useInView<HTMLDivElement>(0.4);
	const a = useReplay(early.ev);
	const b = useReplay(late.ev);
	const [you, setYou] = useState<You | null>(null);
	const input = useRef<HTMLInputElement>(null);
	const { start: startA, finish: finishA, reset: resetA, pause: pauseA, resume: resumeA } = a;
	const { start: startB, finish: finishB, reset: resetB, pause: pauseB, resume: resumeB } = b;

	// Hold both clocks while the lanes are off-screen, so no frames run for a race nobody sees.
	useEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const io = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				resumeA();
				resumeB();
			} else {
				pauseA();
				pauseB();
			}
		});
		io.observe(el);
		return () => io.disconnect();
	}, [ref, pauseA, pauseB, resumeA, resumeB]);

	useEffect(() => {
		if (!inView) return;
		if (reducedMotion()) {
			finishA();
			finishB();
		} else {
			startA();
			startB();
		}
	}, [inView, startA, startB, finishA, finishB]);

	const replay = () => {
		setYou(null);
		startA();
		startB();
	};

	const raceUs = () => {
		resetA();
		resetB();
		setYou({ typed: "", startedAt: 0, ms: 0 });
		if (input.current) input.current.value = "";
		input.current?.focus({ preventScroll: true });
	};

	// The clock starts on the visitor's first key, and both ghosts start with it.
	const onType = (value: string) => {
		const now = performance.now();
		const startedAt = you?.startedAt || now;
		if (!you?.startedAt) {
			startA();
			startB();
		}
		const typed = value.slice(0, TEXT.length);
		setYou({ typed, startedAt, ms: now - startedAt });
		if (typed === TEXT) input.current?.blur();
	};

	const youWpm = you && you.typed === TEXT ? TEXT.length / 5 / (you.ms / 60000) : null;
	const verdict =
		youWpm === null
			? null
			: youWpm > late.wpm
				? "You beat both of us."
				: youWpm > early.wpm
					? "You beat 2018 me."
					: "2018 me got you this time.";

	return (
		<Chapter n="01" eyebrow="The same sentence, five years apart" title="Me in 2018 against me in 2023.">
			<Chapter.Claim>
				TypeRacer gave me this quote twice. Both attempts are replayed here from their keystroke logs, at real speed,
				mistakes and backspaces included.
			</Chapter.Claim>
			<div ref={ref} className="relative rounded-2xl border border-line bg-paper-sunk p-4 sm:p-5">
				<Lane title={monthYear(early.d)} meta={`race ${formatNumber(early.n)}`} text={TEXT} typed={a.typed} ms={a.ms} tone="past" finalWpm={early.wpm} />
				<Lane title={monthYear(late.d)} meta={`race ${formatNumber(late.n)}`} text={TEXT} typed={b.typed} ms={b.ms} tone="now" finalWpm={late.wpm} />
				{you ? (
					<div onClick={() => input.current?.focus({ preventScroll: true })}>
						<Lane title="You" text={TEXT} typed={you.typed} ms={you.ms} tone="you" />
					</div>
				) : null}
				<div className="mt-4 flex flex-wrap items-center gap-2.5">
					<button type="button" onClick={replay} className="rounded-full bg-ink px-4 py-2.5 text-[0.85rem] font-medium text-paper">
						▶ Replay
					</button>
					<button type="button" onClick={raceUs} className="rounded-full border border-line-strong px-4 py-2.5 text-[0.85rem] font-medium text-ink">
						Race us yourself
					</button>
					<span className="text-[0.85rem] text-ink-soft" aria-live="polite">
						{youWpm !== null ? (
							<>
								<b className="text-ink">{youWpm.toFixed(1)} WPM.</b> {verdict} The average typist does about 52.
							</>
						) : you ? (
							"Start typing. The clock starts on your first key."
						) : null}
					</span>
				</div>
				<input
					ref={input}
					onChange={(e) => onType(e.target.value)}
					className="absolute h-px w-px opacity-0"
					style={{ pointerEvents: "none" }}
					autoComplete="off"
					autoCapitalize="off"
					autoCorrect="off"
					spellCheck={false}
					aria-label="Type the quote"
				/>
			</div>
		</Chapter>
	);
}
