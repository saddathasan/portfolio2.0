/* Chapter 09: four expectations the data did not back up, from the last full export. */
import { snapshot } from "../lib/data";
import { Chapter } from "./Chapter";

const hours = snapshot.byHour.flatMap((h) => (h.wpm === null ? [] : [h.wpm]));
const FINDINGS = [
	{
		title: "No speed-for-accuracy trade-off.",
		body: `My accurate races are my fast races (r = ${snapshot.summary.accWpmCorr2021.toFixed(2)} since 2021). A mistake costs a backspace and a retype.`,
	},
	{ title: "Barely any warm-up.", body: "The first race of a session is only about 1 WPM below that session's average." },
	{
		title: "Time of day does not matter.",
		body: `My average stays between ${Math.min(...hours)} and ${Math.max(...hours)} WPM whatever the hour.`,
	},
	{ title: "No fatigue within a race.", body: "My pace holds at about 6.8 characters a second from the first tenth of a quote to the last." },
];

/** A two-by-two grid of short findings (one column on phones). */
export function Findings() {
	return (
		<Chapter n="09" eyebrow="Smaller findings" title="Things I expected that the data did not show.">
			<div className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
				{FINDINGS.map((f) => (
					<div key={f.title} className="bg-paper px-5 py-4 text-[0.95rem] leading-[1.6] text-ink-soft">
						<b className="mb-1 block font-semibold text-ink">{f.title}</b>
						{f.body}
					</div>
				))}
			</div>
		</Chapter>
	);
}
