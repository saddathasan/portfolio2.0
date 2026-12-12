/* Chapter 02: every race in order with the 50-race average and personal bests. The chart
   renders once, finished; a page-coloured cover over the plot slides away left to right so
   the history still appears in race order, as a compositor-only transform. */
import { useEffect, useMemo, useState } from "react";
import { defineChart, dot, lineY, rect, ruleX, ruleY, text } from "@tanstack/charts";
import type { ChartBounds } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react/canvas";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useInView } from "../hooks/useInView";
import { formatNumber, monthYear, snapshot } from "../lib/data";
import { reducedMotion } from "../lib/motion";
import { usePalette, type Palette } from "../lib/palette";
import { crossing, personalBestSteps, rolling50, yearlyQuantiles } from "../lib/stats";
import type { RaceRow } from "../lib/types";
import { Chapter } from "./Chapter";
import { Legend } from "./Legend";
import { Toggle } from "./Toggle";

const AVERAGE_TYPIST = 52;

interface ClimbChartProps {
	races: RaceRow[];
	avg: number[];
	fit: boolean;
	p: Palette;
	phone: boolean;
	height: number;
	/** Plot-area bounds, reported after each paint so the reveal cover can sit on the plot only. */
	onBounds: (bounds: ChartBounds) => void;
}

/** The finished climb chart; mounted only near the viewport, since shaping 7,000+ races is the costly part. */
function ClimbChart({ races, avg, fit, p, phone, height, onBounds }: ClimbChartProps) {
	const data = useMemo(() => {
		const rows = races.map((r, i) => ({ n: r[0], d: r[1], wpm: r[2], acc: r[3], avg: Math.round(avg[i] * 10) / 10 }));
		const N = rows[rows.length - 1].n;
		const firstOf = (y: number) => rows.find((r) => r.d >= `${y}-01-01`)?.n;
		const years = [2018, 2019, 2021, 2023].flatMap((y) => (firstOf(y) ? [{ n: firstOf(y)!, y }] : []));
		const { a, b } = snapshot.powerLaw;
		const fitLine = rows.filter((r) => r.n % 20 === 0 || r.n === 1).map((r) => ({ n: r.n, fit: a * r.n ** b }));
		return { rows, N, years, fitLine, pb: personalBestSteps(races) };
	}, [races, avg]);

	const definition = useMemo(() => {
		const { rows, N, years, fitLine, pb } = data;
		const best = pb[pb.length - 1];
		return defineChart({
			marks: [
				rect([{ y1: 30, y2: 60 }], { x1: () => 0, x2: () => N, y1: "y1", y2: "y2", fill: p.band }),
				ruleY([AVERAGE_TYPIST], { stroke: p.rule, strokeDasharray: "4 3" }),
				text([{ n: N, y: AVERAGE_TYPIST }], { x: "n", y: "y", text: () => "average typist 52", anchor: "end", dx: -6, dy: -7, fill: p.ink2, fontSize: 11 }),
				ruleX(years, { x: "n", stroke: p.grid }),
				text(years, { x: "n", y: () => 4, text: (d) => String(d.y), dx: 4, anchor: "start", fill: p.ink2, fontSize: 11 }),
				dot(rows, { x: "n", y: "wpm", r: phone ? 1.2 : 1.6, fill: p.dot, fillOpacity: 0.55 }),
				lineY(rows.filter((r) => r.n >= 50), { x: "n", y: "avg", stroke: p.s1, strokeWidth: 2 }),
				lineY(pb, { x: "n", y: "wpm", stroke: p.s2, strokeWidth: 2 }),
				text([best], { x: "n", y: "wpm", text: () => `${best.wpm} WPM best`, dy: -9, dx: -4, anchor: "end", fill: p.ink, fontSize: 12, fontWeight: 600 }),
				...(fit ? [lineY(fitLine, { x: "n", y: "fit", stroke: p.ink, strokeWidth: 1.5, strokeDasharray: "5 4" })] : []),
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
	}, [data, fit, p, phone]);

	return (
		<Chart
			definition={definition}
			height={height}
			ariaLabel="Every race in order with the 50-race average and personal bests"
			onRender={({ scene }) => onBounds(scene.chart)}
		/>
	);
}

/** The climb chapter: claim recomputed from live races, the chart, and its reveal. */
export function Climb({ races }: { races: RaceRow[] }) {
	const p = usePalette();
	const phone = useMediaQuery("(max-width: 640px)");
	const [fit, setFit] = useState<"off" | "on">("off");
	// The one-off chart build (~100 ms on a slow phone) should never land mid-scroll: do it in the
	// first idle moment after load, or a screen early if the visitor scrolls there first.
	const [nearRef, near] = useInView<HTMLDivElement>(0, "0px 0px 600px 0px");
	const [idle, setIdle] = useState(false);
	useEffect(() => {
		let idleId = 0;
		// Wait out the hero count-up first, so the build does not steal its frames.
		const timer = setTimeout(() => {
			if ("requestIdleCallback" in window) idleId = requestIdleCallback(() => setIdle(true), { timeout: 3000 });
		}, 1200);
		return () => {
			clearTimeout(timer);
			if (idleId) cancelIdleCallback(idleId);
		};
	}, []);
	const [seenRef, seen] = useInView<HTMLDivElement>(0.3);
	const [bounds, setBounds] = useState<ChartBounds | null>(null);
	const [skipReveal] = useState(reducedMotion);

	const stats = useMemo(() => {
		const avg = rolling50(races);
		return {
			avg,
			cross: crossing(races, avg, AVERAGE_TYPIST),
			y2018: yearlyQuantiles(races).find((y) => y.y === 2018)?.races ?? 0,
		};
	}, [races]);

	const { first, stable } = stats.cross;
	const at = (n: number) => races[n - races[0][0]][1];
	const sameYear = first && stable && at(first).slice(0, 4) === at(stable).slice(0, 4);
	const perDoubling = Math.round((2 ** snapshot.powerLaw.b - 1) * 100);
	const height = phone ? 340 : 440;
	const sameBounds = (b: ChartBounds) =>
		setBounds((old) => (old && old.x === b.x && old.y === b.y && old.width === b.width && old.height === b.height ? old : b));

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
				The steepest part is 2018, when I raced {formatNumber(stats.y2018)} times. After that the gains get smaller,
				which is how practice works: the curve follows the <b>power law of practice</b>, and each doubling of races added
				about {perDoubling}% speed.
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
			<div ref={nearRef} style={{ minHeight: height }} className="relative text-ink-muted">
				<div ref={seenRef}>
					{near || idle ? <ClimbChart races={races} avg={stats.avg} fit={fit === "on"} p={p} phone={phone} height={height} onBounds={sameBounds} /> : null}
				</div>
				{bounds && !skipReveal ? (
					<div
						aria-hidden
						className={`climb-cover ${seen ? "climb-cover-off" : ""}`}
						style={{ left: bounds.x + 1, top: bounds.y - 14, width: bounds.width + 5, height: bounds.height + 14 }}
					/>
				) : null}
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
