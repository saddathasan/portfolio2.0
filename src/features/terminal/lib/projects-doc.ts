/* The terminal's projects.md and projects.json: one chronological record of
   every project, generated from site.ts so the files never drift from the GUI. */
import { projects, type ProjectEntry } from "@/data/site";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const KIND_LABEL: Record<ProjectEntry["kind"], string> = {
	work: "Employer work",
	client: "Client work",
	personal: "Personal",
};

/** Every project, newest first; same-month ties keep the curated `order`. */
export const projectsByDate: ProjectEntry[] = [...projects].sort(
	(a, b) => b.date.localeCompare(a.date) || a.order - b.order,
);

const monthYear = (date: string) => {
	const [y, m] = date.split("-");
	return `${MONTHS[Number(m) - 1]} ${y}`;
};

const status = (p: ProjectEntry) =>
	p.liveUrl ? "live" : p.sourceUrl ? "open source" : "internal";

const section = (p: ProjectEntry): string[] => [
	`### ${p.title}`,
	"",
	`${p.period && p.period.includes("–") ? p.period : monthYear(p.date)} · ${KIND_LABEL[p.kind]} · ${status(p)}`,
	"",
	`${p.tagline}.`,
	"",
	p.description,
	"",
	`- Impact: ${p.impact}`,
	`- Stack:  ${p.technologies.join(", ")}`,
	...(p.liveUrl ? [`- Live:   ${p.liveUrl}`] : []),
	...(p.sourceUrl ? [`- Source: ${p.sourceUrl}`] : []),
	"",
];

/** Text of projects.md: an index to scan, then every project in full, grouped by year. */
export function projectsMarkdown(): string {
	const years = [...new Set(projectsByDate.map((p) => p.date.slice(0, 4)))];

	return [
		"# Projects",
		"",
		"Some of the projects I have worked on, newest first.",
		"",
		"## Index",
		"",
		// Unpadded on purpose: padded columns wrap into a mess at phone width.
		...projectsByDate.map((p) => `${p.date}  ${p.title} · ${p.kind} · ${status(p)}`),
		"",
		...years.flatMap((y) => [
			"---",
			"",
			`## ${y}`,
			"",
			...projectsByDate.filter((p) => p.date.startsWith(y)).flatMap(section),
		]),
	]
		.join("\n")
		.trimEnd();
}

/** projects.json: the same records as plain data, for anyone who prefers to read JSON. */
export const projectsJson = projectsByDate.map((p) => ({
	title: p.title,
	date: p.date,
	period: p.period ?? null,
	type: p.kind,
	status: status(p),
	summary: p.tagline,
	description: p.description,
	impact: p.impact,
	stack: p.technologies,
	live: p.liveUrl ?? null,
	source: p.sourceUrl ?? null,
}));
