/* Chapter 05: quotes I typed twice a year or more apart. A dumbbell sample slides from
   first to latest attempt; a histogram shows the gain across every pair. */
import { useMemo, useState } from "react";
import { defineChart, dot, rect, ruleX } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { formatNumber, snapshot } from "../lib/data";
import { reducedMotion } from "../lib/motion";
import { usePalette } from "../lib/palette";
import { Chapter } from "./Chapter";
import { ChartFrame } from "./ChartFrame";
import { Legend } from "./Legend";

const PAIRS = snapshot.pairs.map(([w1, w2, y1, y2]) => ({ w1, w2, y1, y2, g: w2 - w1 }));
const GAINS = PAIRS.map((q) => q.g).sort((x, y) => x - y);
const FASTER = Math.round((100 * PAIRS.filter((q) => q.g > 0).length) / PAIRS.length);
const MEDIAN_GAIN = GAINS[Math.floor(GAINS.length / 2)];

// A fixed-seed shuffle: a random-looking 26 pairs, the same on every visit, not the best ones.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SAMPLE = [...PAIRS]
	.sort(() => rnd() - 0.5)
	.slice(0, 26)
	.sort((x, y) => x.w1 - y.w1)
	.map((q, i) => ({ ...q, i, id: `p${i}` }));

const BINS = Array.from({ length: 19 }, (_, k) => {
	const x1 = -20 + k * 5;
	return { x1, x2: x1 + 5, n: PAIRS.filter((q) => q.g >= x1 && q.g < x1 + 5).length };
});

/** Dumbbell sample plus the gains histogram, with the claim computed from all pairs. */
export function SameQuote() {
	const p = usePalette();
	const [moved, setMoved] = useState(false);

	const dumbbell = useMemo(
		() =>
			defineChart({
				marks: [
					rect(SAMPLE, { key: "id", x1: "w1", x2: (d) => (moved ? d.w2 : d.w1), y1: (d) => d.i - 0.06, y2: (d) => d.i + 0.06, fill: p.soft }),
					dot(SAMPLE, { key: "id", x: "w1", y: "i", r: 4.5, fill: p.past }),
					dot(SAMPLE, { key: "id", x: (d) => (moved ? d.w2 : d.w1), y: "i", r: 4.5, fill: p.s1, stroke: p.halo, strokeWidth: 1.5 }),
				],
				scales: {
					x: { scale: scaleLinear().domain([15, 100]), grid: true, axis: { label: "WPM" } },
					y: { scale: scaleLinear().domain([25.8, -0.8]), axis: false },
				},
				tooltip: { use: tooltip, format: (pt) => `First: ${pt.datum.w1} WPM (${pt.datum.y1})\nLatest: ${pt.datum.w2} WPM (${pt.datum.y2})` },
			}),
		[moved, p],
	);

	const gains = useMemo(
		() =>
			defineChart({
				marks: [
					rect(BINS.filter((d) => d.x1 < 0), { key: "x1", x1: "x1", x2: "x2", y1: () => 0, y2: "n", fill: p.past, inset: 1 }),
					rect(BINS.filter((d) => d.x1 >= 0), { key: "x1", x1: "x1", x2: "x2", y1: () => 0, y2: "n", fill: p.s1, inset: 1 }),
					ruleX([0], { stroke: p.ink, strokeWidth: 1 }),
				],
				scales: {
					x: { scale: scaleLinear().domain([-20, 75]), axis: { label: "WPM gained" } },
					y: { scale: scaleLinear, nice: true, grid: true, axis: { label: "Quotes" } },
				},
				motion: { delay: ({ datumIndex }) => (datumIndex ?? 0) * 25 },
				tooltip: { use: tooltip, format: (pt) => `${pt.datum.x1} to ${pt.datum.x2} WPM faster\n${pt.datum.n} quotes` },
			}),
		[p],
	);

	// The latest attempts start on top of the first ones, then slide to where they landed.
	const slide = () => setTimeout(() => setMoved(true), reducedMotion() ? 0 : 450);

	return (
		<Chapter n="05" eyebrow="A fair comparison" title="Same quote, a year or more later: faster almost every time.">
			<Chapter.Claim>
				Some quotes are harder than others, so the fairest test is a quote I typed twice. <b>{formatNumber(PAIRS.length)}</b>{" "}
				quotes came back to me a year or more later, and I was faster on <b>{FASTER}%</b> of them, by a median of{" "}
				<b>{MEDIAN_GAIN.toFixed(1)} WPM</b>.
			</Chapter.Claim>
			<div className="grid items-start gap-10 md:grid-cols-[1.1fr_1fr]">
				<div>
					<Legend
						items={[
							{ label: "First attempt", color: p.past, shape: "dot" },
							{ label: "Latest attempt", color: p.s1, shape: "dot" },
						]}
					/>
					<ChartFrame definition={dumbbell} height={520} label="Same quote, first and latest attempt" onVisible={slide} />
					<Chapter.Source>A random 26 of the pairs, not the best ones.</Chapter.Source>
				</div>
				<div>
					<h3 className="font-display text-[1.1rem] font-semibold text-ink">All {formatNumber(PAIRS.length)} pairs</h3>
					<p className="mb-3 mt-1 text-ink-soft">How much faster the latest attempt was.</p>
					<ChartFrame definition={gains} height={300} label="Distribution of WPM gained on repeated quotes" />
				</div>
			</div>
		</Chapter>
	);
}
