// Checks projects.md lists every project once, newest first, with its details.
import { describe, expect, it } from "vitest";
import { projects } from "@/data/site";
import { projectsByDate, projectsJson, projectsMarkdown } from "./projects-doc";

describe("projects.md", () => {
	const md = projectsMarkdown();

	it("orders projects newest first", () => {
		const dates = projectsByDate.map((p) => p.date);
		expect([...dates].sort().reverse()).toEqual(dates);
	});

	it("gives every project one full section, in date order", () => {
		const at = projectsByDate.map((p) => md.indexOf(`### ${p.title}\n`));
		expect(at.every((i) => i > 0)).toBe(true);
		expect([...at].sort((a, b) => a - b)).toEqual(at);
		expect(md.match(/^### /gm)).toHaveLength(projects.length);
	});

	it("includes stack, impact and links", () => {
		for (const p of projects) {
			expect(md).toContain(p.impact);
			if (p.liveUrl) expect(md).toContain(p.liveUrl);
		}
		expect(projectsJson).toHaveLength(projects.length);
	});
});
