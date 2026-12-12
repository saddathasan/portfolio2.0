/* Chapter 08: every break of two months or more since 2022, speed before vs after,
   as a dumbbell that slides from the old speed to the comeback speed. */
import { useMemo, useState } from "react";
import { defineChart, dot, rect, text } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { monthYear, snapshot } from "../lib/data";
import { reducedMotion } from "../lib/motion";
import { usePalette } from "../lib/palette";
import { Chapter } from "./Chapter";
import { ChartFrame } from "./ChartFrame";
import { Legend } from "./Legend";

const BREAKS = snapshot.breaks.map((b, i) => ({
	...b,
	i,
	id: `b${i}`,
	label: `${Math.round(b.gapDays / 30)} months off, back in ${monthYear(b.d, true)}`,
}));

/** Before/after dumbbell for each long break, with the share of speed kept. */
export function TimeOff() {
	const p = usePalette();
	const phone = useMediaQuery("(max-width: 640px)");
	const [moved, setMoved] = useState(false);

	const definition = useMemo(
		() =>
			defineChart({
				marks: [
					rect(BREAKS, { key: "id", x1: "before", x2: (d) => (moved ? d.after : d.before), y1: (d) => d.i - 0.05, y2: (d) => d.i + 0.05, fill: p.soft }),
					dot(BREAKS, { key: "id", x: "before", y: "i", r: 5, fill: p.past }),
					dot(BREAKS, { key: "id", x: (d) => (moved ? d.after : d.before), y: "i", r: 5, fill: p.s1, stroke: p.halo, strokeWidth: 1.5 }),
					text(BREAKS, { key: "id", x: () => 55.4, y: "i", text: "label", anchor: "start", dy: -13, fill: p.ink2, fontSize: phone ? 10 : 11 }),
					text(BREAKS, { key: "id", x: () => 75.6, y: "i", text: (d) => `${d.kept}%`, anchor: "end", dy: -13, fill: (d) => (d.kept >= 100 ? p.s1 : p.ink2), fontSize: 12, fontWeight: 600 }),
				],
				scales: {
					x: { scale: scaleLinear().domain([55, 76]), grid: true, axis: { label: "WPM" } },
					y: { scale: scaleLinear().domain([BREAKS.length - 0.4, -0.9]), axis: false },
				},
				tooltip: { use: tooltip, format: (pt) => `${pt.datum.label}\nbefore ${pt.datum.before} WPM, after ${pt.datum.after} WPM (${pt.datum.kept}%)` },
			}),
		[moved, p, phone],
	);

	return (
		<Chapter n="08" eyebrow="Time off" title="Months away, and the speed was still there.">
			<Chapter.Claim>
				Since 2022 I have taken seven breaks of two to five months. Each row compares my last 20 races before a break
				with my first 5 after it. I came back at <b>93% to 107%</b> of my speed every time. A skill practised this much
				does not fade quickly.
			</Chapter.Claim>
			<Legend
				items={[
					{ label: "Before the break", color: p.past, shape: "dot" },
					{ label: "First 5 races after", color: p.s1, shape: "dot" },
				]}
			/>
			<ChartFrame
				definition={definition}
				height={phone ? 360 : 330}
				label="Speed before and after each break"
				onVisible={() => setTimeout(() => setMoved(true), reducedMotion() ? 0 : 450)}
			/>
		</Chapter>
	);
}
