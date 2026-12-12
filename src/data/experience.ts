import { experience as companies, companyPeriod, formatPeriod, skillGroups } from "./site";

export interface Experience {
	id: string;
	company: string;
	role: string;
	period: string;
	type: string;
	achievements: string[];
	technologies: string[];
	subExperiences?: {
		company: string;
		period: string;
		achievements: string[];
		technologies: string[];
	}[];
}

export interface SkillCategory {
	title: string;
	description: string;
	skills: string[];
}

// Selector off site.ts — one entry per role, newest first, so the terminal shows
// the full promotion history with each role's own dates and highlights.
export const experiences: Experience[] = companies.flatMap((c) =>
	[...c.roles].reverse().map((role, i) => ({
		id: `${c.id}-${i}`,
		company: c.formerName
			? `${c.company} (formerly ${c.formerName})`
			: c.company,
		role: role.title,
		period:
			(c.roles.length > 1
				? formatPeriod(role.start, role.end)
				: companyPeriod(c)) || "—",
		type: role.type ?? "",
		achievements: role.highlights ?? [],
		technologies: role.technologies ?? [],
	})),
);

export const skillCategories: SkillCategory[] = skillGroups.map((g) => ({
	title: g.title,
	description: g.description,
	skills: g.skills.map((s) => s.name),
}));
