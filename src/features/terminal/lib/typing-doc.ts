/* The terminal's typing.md: my TypeRacer numbers as text, from the snapshot's summary and
   years. Named JSON imports keep the race array (only /typing needs it) out of the terminal. */
import { bestReplay, summary, years } from "@/data/typing/typing.json";
import type { ReplayRecord, TypingSummary, YearStats } from "@/features/typing/lib/types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fmt = new Intl.NumberFormat("en");
const monthYear = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;

/** The race `replay` animates: my fastest, with its keystroke log. */
export const bestRace = bestReplay as ReplayRecord;

/** Text of typing.md: headline numbers, then the median speed per year as a bar. */
export function typingMarkdown(): string {
	const s = summary as TypingSummary;
	// Years with a handful of races (2014, 2016) say nothing about speed.
	const shown = (years as YearStats[]).filter((y) => y.races >= 20);
	return [
		"# Typing",
		"",
		`Twelve years on TypeRacer: ${fmt.format(s.races)} races, ${(s.chars / 1e6).toFixed(2)} million characters.`,
		"",
		"## Numbers",
		"",
		`- Best race: ${s.best} WPM (${monthYear(s.bestDate)})`,
		`- Now: ${s.avgLast100} WPM, average of my last 100 races`,
		`- At the start: ${s.avgFirst100} WPM, average of my first 100 races`,
		`- Accuracy: ${s.acc}%`,
		`- Races won: ${fmt.format(s.wins)}`,
		"",
		"## Median WPM by year",
		"",
		// One block per 4 WPM keeps the longest bar under 20 characters, so it fits a phone.
		...shown.map((y) => `${y.y}  ${y.med.toFixed(1).padStart(4)}  ${"█".repeat(Math.round(y.med / 4))}`),
		"",
		`Numbers from my export of ${s.last}.`,
		"Type 'replay' to watch my best race at real speed, or 'open typing' for the full story with charts.",
	].join("\n");
}
