/* Chapter 02: every race in order with the 50-race average and personal bests. On first
   view the history plays forward in race order; a toggle adds the power-law fit. */
import { useEffect, useMemo, useState } from "react";
import { defineChart, dot, lineY, rect, ruleX, ruleY, text } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useInView } from "../hooks/useInView";
import { formatNumber, monthYear, snapshot } from "../lib/data";
import { tween } from "../lib/motion";
import { usePalette } from "../lib/palette";
import { crossing, personalBestSteps, rolling50, yearlyQuantiles } from "../lib/stats";
import type { RaceRow } from "../lib/types";
import { Chapter } from "./Chapter";
import { Legend } from "./Legend";
import { Toggle } from "./Toggle";

// 30 redraws over 1.8 s: enough frames to read as motion, few enough to stay cheap with 7,000+ dots.
const STEPS = 30;
const PLAY_MS = 1800;
const AVERAGE_TYPIST = 52;

/** The climb chart plus its claim, which recomputes the 52 WPM crossing from live races. */
export function Climb({ races }: { races: RaceRow[] }) {
	const p = usePalette();
	const phone = useMediaQuery("(max-width: 640px)");
	const [ref, inView] = useInView<HTMLDivElement>();
	const [step, setStep] = useState(0);
	const [fit, setFit] = useState<"off" | "on">("off");

	const data = useMemo(() => {
		const avg = rolling50(races);
		const rows = races.map((r, i) => ({ n: r[0], d: r[1], wpm: r[2], acc: r[3], avg: Math.round(avg[i] * 10) / 10 }));
		const N = rows[rows.length - 1].n;
		const firstOf = (y: number) => rows.find((r) => r.d >= `${y}-01-01`)?.n;
		const years = [2018, 2019, 2021, 2023].flatMap((y) => (firstOf(y) ? [{ n: firstOf(y)!, y }] : []));
		const { a, b } = snapshot.powerLaw;
		const fitLine = rows.filter((r) => r.n % 20 === 0 || r.n === 1).map((r) => ({ n: r.n, fit: a * r.n ** b }));
		return { rows, N, years, fitLine, pb: personalBestSteps(races), cross: crossing(races, avg, AVERAGE_TYPIST) };
	}, [races]);

	useEffect(() => {
		if (!inView) return;
		return tween(PLAY_MS, (t) => setStep(Math.round(t * STEPS)));
	}, [inView]);

	const definition = useMemo(() => {
		const { rows, N, years, fitLine, pb } = data;
		const upto = step >= STEPS ? N : Math.round((N * step) / STEPS);
		const shown = rows.filter((r) => r.n <= upto);
		const best = pb[pb.length - 1];
		const done = upto >= N;
		return defineChart({
			marks: [
				rect([{ y1: 30, y2: 60 }], { x1: () => 0, x2: () => N, y1: "y1", y2: "y2", fill: p.band }),
				ruleY([AVERAGE_TYPIST], { stroke: p.rule, strokeDasharray: "4 3" }),
				text([{ n: N, y: AVERAGE_TYPIST }], { x: "n", y: "y", text: () => "average typist 52", anchor: "end", dx: -6, dy: -7, fill: p.ink2, fontSize: 11 }),
				ruleX(years, { x: "n", stroke: p.grid }),
				text(years, { x: "n", y: () => 4, text: (d) => String(d.y), dx: 4, anchor: "start", fill: p.ink2, fontSize: 11 }),
				dot(shown, { x: "n", y: "wpm", r: phone ? 1.2 : 1.6, fill: p.dot, fillOpacity: 0.55 }),
				lineY(shown.filter((r) => r.n >= 50), { x: "n", y: "avg", stroke: p.s1, strokeWidth: 2 }),
				lineY(pb.filter((s) => s.n <= upto), { x: "n", y: "wpm", stroke: p.s2, strokeWidth: 2 }),
				...(done
					? [text([best], { x: "n", y: "wpm", text: () => `${best.wpm} WPM best`, dy: -9, dx: -4, anchor: "end", fill: p.ink, fontSize: 12, fontWeight: 600 })]
					: []),
				...(done && fit === "on" ? [lineY(fitLine, { x: "n", y: "fit", stroke: p.ink, strokeWidth: 1.5, strokeDasharray: "5 4" })] : []),
			],
			scales: {
				x: { scale: scaleLinear().domain([0, N]), axis: { label: "Race number" } },
				y: { scale: scaleLinear().domain([0, 105]), grid: true, axis: { label: "WPM" } },
			},
			focus: "nearest-x",
			tooltip: {
				use: tooltip,
				format(pt) {
					const i = Math.max(0, Math.min(rows.length - 1, Math.round(Number(pt.xValue)) - rows[0].n));
					const r = rows[i];
					return `Race ${formatNumber(r.n)} · ${r.d}\n${r.wpm} WPM · ${r.acc}% accuracy\nAverage of last 50: ${r.avg}`;
				},
			},
		});
	}, [data, step, fit, p, phone]);

	const { first, stable } = data.cross;
	const at = (n: number) => data.rows[n - data.rows[0].n].d;
	const sameYear = first && stable && at(first).slice(0, 4) === at(stable).slice(0, 4);
	const y2018 = yearlyQuantiles(races).find((y) => y.y === 2018)?.races ?? 0;
	const perDoubling = Math.round((2 ** snapshot.powerLaw.b - 1) * 100);
	const height = phone ? 340 : 440;

	return (
		<Chapter
			n="02"
			eyebrow="The climb"
			title="Every race, in the order I typed them."
			aside={
				<Toggle
					label="Learning curve"
					value={fit}
					onChange={setFit}
					options={[
						{ value: "off", label: "Races" },
						{ value: "on", label: "+ learning curve" },
					]}
				/>
			}
		>
			<Chapter.Claim>
				{first ? (
					<>
						My 50-race average first passed the average typist (<b>52 WPM</b>) at race {formatNumber(first)} in{" "}
						{monthYear(at(first))}
						{stable ? `, and has stayed above it since race ${formatNumber(stable)} ${sameYear ? `that ${monthYear(at(stable)).split(" ")[0]}` : `in ${monthYear(at(stable))}`}` : ""}.{" "}
					</>
				) : null}
				The steepest part is 2018, when I raced {formatNumber(y2018)} times. After that the gains get smaller, which is
				how practice works: the curve follows the <b>power law of practice</b>, and each doubling of races added about{" "}
				{perDoubling}% speed.
			</Chapter.Claim>
			<Legend
				items={[
					{ label: "One race", color: p.dot, shape: "dot" },
					{ label: "Average of the last 50", color: p.s1 },
					{ label: "Personal best", color: p.s2 },
					{ label: "Most people (30 to 60 WPM)", color: p.band, shape: "square" },
					...(fit === "on" ? [{ label: "Power-law fit", color: p.ink, shape: "dash" as const }] : []),
				]}
			/>
			<div ref={ref} style={{ minHeight: height }} className="text-ink-muted">
				{inView ? <Chart definition={definition} height={height} ariaLabel="Every race in order with the 50-race average and personal bests" /> : null}
			</div>
			<Chapter.Source>
				Typical range and the 52 WPM average: Dhakal et al.,{" "}
				<a href="https://userinterfaces.aalto.fi/136Mkeystrokes/" target="_blank" rel="noreferrer">
					136 million keystrokes
				</a>{" "}
				(CHI 2018). Learning curve: Newell and Rosenbloom (1981).
			</Chapter.Source>
		</Chapter>
	);
}
