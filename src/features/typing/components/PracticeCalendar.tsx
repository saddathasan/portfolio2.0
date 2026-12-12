/* Chapter 03: one row per year, one cell per week, darker for more races. Recomputed
   from the merged races, so new weeks fill in as I race. */
import { useMemo } from "react";
import { scaleLinear as d3Linear } from "d3-scale";
import { defineChart, rect } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { useGuiTheme } from "@/features/elegant/lib/gui-theme";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { usePalette } from "../lib/palette";
import { weeklyCells } from "../lib/stats";
import type { RaceRow } from "../lib/types";
import { Chapter } from "./Chapter";
import { ChartFrame } from "./ChartFrame";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKS_PER_MONTH = 30.44 / 7;

/** Weekly race counts as a year-by-week heatmap. */
export function PracticeCalendar({ races }: { races: RaceRow[] }) {
	const p = usePalette();
	const phone = useMediaQuery("(max-width: 640px)");
	const dark = useGuiTheme() === "dark";

	const definition = useMemo(() => {
		const cells = weeklyCells(races);
		const first = cells[0].y;
		const last = cells[cells.length - 1].y;
		const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
		const blank = years.flatMap((y) => Array.from({ length: 53 }, (_, w) => ({ y, w, c: 0 })));
		const max = Math.max(...cells.map((c) => c.c));
		return defineChart({
			marks: [
				rect(blank, { x1: (d) => d.w, x2: (d) => d.w + 0.82, y1: (d) => d.y - 0.4, y2: (d) => d.y + 0.4, fill: p.cell, radius: 2, motion: false }),
				rect(cells, {
					key: (d) => `${d.y}-${d.w}`,
					x1: (d) => d.w,
					x2: (d) => d.w + 0.82,
					y1: (d) => d.y - 0.4,
					y2: (d) => d.y + 0.4,
					// Square root so a 200-race week does not wash out every ordinary one.
					color: (d) => Math.sqrt(d.c),
					radius: 2,
					motion: { delay: ({ datumIndex }) => (datumIndex ?? 0) * 0.5 },
				}),
			],
			scales: {
				x: {
					scale: scaleLinear().domain([0, 53]),
					axis: {
						label: "Week of the year",
						ticks: {
							values: MONTHS.map((_, m) => m * WEEKS_PER_MONTH).filter((_, m) => !phone || m % 3 === 0),
							format: (v: number) => MONTHS[Math.round(v / WEEKS_PER_MONTH)] ?? "",
						},
					},
				},
				y: { scale: scaleLinear().domain([last + 0.6, first - 0.6]), axis: { ticks: { values: years, format: (v: number) => String(v) } } },
			},
			color: { scale: () => d3Linear<string>().domain([1, Math.sqrt(max)]).range(p.calendar) },
			tooltip: { use: tooltip, format: (pt) => (pt.datum.c ? `${pt.datum.y}, week ${pt.datum.w + 1}\n${pt.datum.c} races` : "") },
		});
	}, [races, p, phone]);

	return (
		<Chapter n="03" eyebrow="Practice" title="The weeks I showed up.">
			<Chapter.Claim>
				Each square is one week; {dark ? "brighter" : "darker"} means more races. Two long bursts did most of the work: <b>2018</b> and{" "}
				<b>spring 2021</b>, when I raced 1,000 times in seven weeks. Since 2022 I race less often, but I keep coming back.
			</Chapter.Claim>
			<ChartFrame definition={definition} height={phone ? 320 : 380} label="Races per week, one row per year" />
		</Chapter>
	);
}
