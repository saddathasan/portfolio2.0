/* Chapter 04: each year's spread of race speeds as a range bar, recomputed from the
   merged races so the current year keeps up. */
import { useMemo } from "react";
import { defineChart, rect, ruleX, text } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { formatNumber } from "../lib/data";
import { usePalette } from "../lib/palette";
import { yearlyQuantiles } from "../lib/stats";
import type { RaceRow } from "../lib/types";
import { Chapter } from "./Chapter";
import { ChartFrame } from "./ChartFrame";
import { Legend } from "./Legend";

/** Middle-half bar, 10th to 90th whisker and median tick for every year with 20+ races. */
export function YearRanges({ races }: { races: RaceRow[] }) {
	const p = usePalette();
	const phone = useMediaQuery("(max-width: 640px)");

	const definition = useMemo(() => {
		const yrs = yearlyQuantiles(races).filter((y) => y.races >= 20);
		const top = yrs[yrs.length - 1].y;
		return defineChart({
			marks: [
				ruleX([52], { stroke: p.rule, strokeDasharray: "4 3" }),
				rect(yrs, { key: "y", x1: "p10", x2: "p90", y1: (d) => d.y - 0.05, y2: (d) => d.y + 0.05, fill: p.soft }),
				rect(yrs, { key: "y", x1: "p25", x2: "p75", y1: (d) => d.y - 0.28, y2: (d) => d.y + 0.28, fill: p.s1, radius: 3 }),
				rect(yrs, { key: "y", x1: (d) => d.med - 0.2, x2: (d) => d.med + 0.2, y1: (d) => d.y - 0.36, y2: (d) => d.y + 0.36, fill: p.ink }),
				text(yrs, { x: "p90", y: "y", text: (d) => d.med.toFixed(1), dx: 8, anchor: "start", fill: p.ink2, fontSize: 11 }),
			],
			scales: {
				x: { scale: scaleLinear().domain([15, 90]), grid: true, axis: { label: "WPM" } },
				y: { scale: scaleLinear().domain([top + 0.6, yrs[0].y - 0.6]), axis: { ticks: { values: yrs.map((y) => y.y), format: (v: number) => String(v) } } },
			},
			motion: { delay: ({ datumIndex }) => (datumIndex ?? 0) * 40 },
			tooltip: {
				use: tooltip,
				format: (pt) =>
					`${pt.datum.y} · ${formatNumber(pt.datum.races)} races\nmedian ${pt.datum.med} · middle half ${pt.datum.p25} to ${pt.datum.p75}\nbest ${pt.datum.best}`,
			},
		});
	}, [races, p]);

	return (
		<Chapter n="04" eyebrow="Year by year" title="My slow days caught up with my old fast days.">
			<Chapter.Claim>
				Each row is a year. The thick bar holds my middle half of races, the thin line runs from my slowest tenth to my
				fastest tenth. In 2021 my <b>slow</b> races were faster than my <b>fast</b> races in 2018.
			</Chapter.Claim>
			<Legend
				items={[
					{ label: "Middle 50% of races", color: p.s1, shape: "square" },
					{ label: "10th to 90th percentile", color: p.soft },
					{ label: "Median", color: p.ink, shape: "square" },
				]}
			/>
			<ChartFrame definition={definition} height={phone ? 360 : 420} label="WPM range per year" />
		</Chapter>
	);
}
