/* Home page "Typing" section: one row with my best race and recent average, linking to the
   full story at /typing. Reads typing-lite.json, so the home bundle skips the race array. */
import lite from "@/data/typing/typing-lite.json";
import { WorkRow } from "../primitives/WorkRow";

/** A single WorkRow teaser for /typing, using the last export's numbers. */
export function TypingSection() {
	const { best, avgLast100, races } = lite.summary;
	return (
		<WorkRow
			title="Twelve years of typing"
			note="TypeRacer"
			meta={`best ${best} · recent ${avgLast100} WPM`}
			description={`${races.toLocaleString("en")} races, told from every keystroke log: ghost replays, practice, mistakes and rhythm.`}
			href="/typing"
		/>
	);
}
