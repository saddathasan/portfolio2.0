/* Chapter 07: a QWERTY heatmap of my per-key speed or error rate since 2021, from the
   last full export. Phones drop the per-key numbers, which would not fit. */
import { useMemo, useState } from "react";
import { scaleLinear as d3Linear } from "d3-scale";
import { defineChart, rect, text } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { useGuiTheme } from "@/features/elegant/lib/gui-theme";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { formatNumber, snapshot } from "../lib/data";
import { usePalette } from "../lib/palette";
import { Chapter } from "./Chapter";
import { ChartFrame } from "./ChartFrame";
import { Toggle } from "./Toggle";

type Metric = "ms" | "err";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const OFFSET = [0, 0.3, 0.8];
const BY_KEY = new Map(snapshot.keys.map((k) => [k.k, k]));
const KEYS = ROWS.flatMap((row, r) =>
	[...row].map((k, i) => {
		const x = OFFSET[r] + i;
		return { ...BY_KEY.get(k)!, id: k, label: k.toUpperCase(), x1: x, x2: x + 0.92, y1: r, y2: r + 0.86, cx: x + 0.46, cy: r + 0.43 };
	}),
);

// The colour ramp runs dark-to-blue on light paper and dim-to-bright on dark, so the word follows the theme.
const note = (metric: Metric, shade: string) =>
	metric === "ms"
		? `Median time to press each key, races since 2021. ${shade} is slower. H, O and N are my quickest. Q, Z and X are rare enough that my fingers never got used to them.`
		: `Share of presses that were wrong, races since 2021. ${shade} is more mistakes. The same rare letters, Q, X and Z, are also the ones I miss most.`;

/** Keyboard heatmap with a Speed / Mistakes toggle that recolours the keys in place. */
export function KeyboardHeatmap() {
	const p = usePalette();
	const phone = useMediaQuery("(max-width: 640px)");
	const [metric, setMetric] = useState<Metric>("ms");
	const dark = useGuiTheme() === "dark";

	const definition = useMemo(() => {
		const values = KEYS.map((k) => k[metric]);
		return defineChart({
			marks: [
				rect(KEYS, { key: "id", x1: "x1", x2: "x2", y1: "y1", y2: "y2", color: metric, radius: phone ? 4 : 6 }),
				text(KEYS, { key: "id", x: "cx", y: "cy", text: "label", fill: p.ink, fontSize: phone ? 12 : 13, fontWeight: 600, dy: phone ? 0 : -6 }),
				...(phone
					? []
					: [text(KEYS, { key: "id", x: "cx", y: "cy", text: (k) => (metric === "ms" ? `${k.ms}ms` : `${k.err}%`), fill: p.ink2, fontSize: 10, dy: 9 })]),
			],
			scales: { x: { scale: scaleLinear().domain([0, 10]), axis: false }, y: { scale: scaleLinear().domain([2.9, 0]), axis: false } },
			color: { scale: () => d3Linear<string>().domain([Math.min(...values), Math.max(...values)]).range(p.keys) },
			motion: { delay: ({ datumIndex }) => (datumIndex ?? 0) * 12 },
			tooltip: { use: tooltip, format: (pt) => `${pt.datum.label}: ${pt.datum.ms} ms median · ${pt.datum.err}% wrong\n${formatNumber(pt.datum.n)} presses` },
		});
	}, [metric, p, phone]);

	return (
		<Chapter
			n="07"
			eyebrow="My keyboard"
			title="Where my fingers hesitate."
			aside={
				<Toggle
					label="Keyboard metric"
					value={metric}
					onChange={setMetric}
					options={[
						{ value: "ms", label: "Speed" },
						{ value: "err", label: "Mistakes" },
					]}
				/>
			}
		>
			<Chapter.Claim>{note(metric, dark ? "Brighter" : "Darker")}</Chapter.Claim>
			<ChartFrame definition={definition} height={phone ? 150 : 240} label="Keyboard heatmap" />
		</Chapter>
	);
}
