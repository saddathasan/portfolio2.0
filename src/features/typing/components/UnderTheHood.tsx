/* Chapter 06: keystroke-level change, from the last full export. Backspaces per 100
   characters by year, and the distribution of time between keys by era. */
import { useMemo } from "react";
import { scaleOrdinal } from "d3-scale";
import { barY, defineChart, lineY, text } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { snapshot } from "../lib/data";
import { usePalette } from "../lib/palette";
import { Chapter } from "./Chapter";
import { ChartFrame } from "./ChartFrame";
import { Legend } from "./Legend";

const BACKS = snapshot.years.flatMap((y) => (y.back != null && y.races >= 20 ? [{ y: String(y.y), back: y.back }] : []));
const ERAS = snapshot.rhythm.map((r) => r.era);
const RHYTHM = snapshot.rhythm.flatMap((r) => r.bins.map((pct, i) => ({ era: r.era, ms: i * 20 + 10, pct })));

/** Backspace bars and rhythm curves side by side (stacked on phones). */
export function UnderTheHood() {
	const p = usePalette();

	const backs = useMemo(
		() =>
			defineChart({
				marks: [
					barY(BACKS, { key: "y", x: "y", y: "back", fill: p.s1 }),
					text(BACKS, { x: "y", y: "back", text: (d) => d.back.toFixed(1), dy: -8, fill: p.ink2, fontSize: 11 }),
				],
				scales: {
					x: { scale: () => scaleBand<string>().padding(0.3) },
					y: { scale: scaleLinear().domain([0, 25]), grid: true },
				},
				tooltip: { use: tooltip, format: (pt) => `${pt.datum.y}: ${pt.datum.back.toFixed(1)} backspaces per 100 characters` },
			}),
		[p],
	);

	const rhythm = useMemo(
		() =>
			defineChart({
				marks: [lineY(RHYTHM, { x: "ms", y: "pct", z: "era", color: "era", strokeWidth: 2 })],
				scales: {
					x: { scale: scaleLinear().domain([0, 600]), axis: { label: "Milliseconds between two keys" } },
					y: { scale: scaleLinear, nice: true, grid: true, axis: { label: "% of keystrokes" } },
				},
				color: { scale: () => scaleOrdinal<string, string>().domain(ERAS).range(p.eras) },
				motion: { delay: ({ seriesIndex }) => (seriesIndex ?? 0) * 150 },
				tooltip: { use: tooltip, format: (pt) => `${pt.datum.era}: ${pt.datum.pct}% of keys at ${pt.datum.ms - 10} to ${pt.datum.ms + 10} ms` },
			}),
		[p],
	);

	return (
		<Chapter n="06" eyebrow="Under the hood" title="Fewer mistakes, and a quicker, steadier rhythm.">
			<Chapter.Claim>
				In 2017 I pressed backspace <b>23 times per 100 characters</b>. By 2023 it was <b>5.5</b>, a quarter as many. My
				fingers also got quicker: the typical gap between two keys shrank from <b>162 ms to 127 ms</b>, and the share of
				keys pressed within 100 ms of the last one doubled.
			</Chapter.Claim>
			<div className="grid items-start gap-10 md:grid-cols-[1.1fr_1fr]">
				<div>
					<h3 className="mb-2 font-display text-[1.1rem] font-semibold text-ink">Backspaces per 100 characters</h3>
					<ChartFrame definition={backs} height={300} label="Backspaces per 100 characters by year" />
				</div>
				<div>
					<h3 className="mb-2 font-display text-[1.1rem] font-semibold text-ink">Time between keystrokes</h3>
					<Legend items={ERAS.map((era, i) => ({ label: era, color: p.eras[i] }))} />
					<ChartFrame definition={rhythm} height={270} label="Distribution of time between keystrokes by era" />
				</div>
			</div>
		</Chapter>
	);
}
