/* Opening of the typing story: where I started, where I am, and four headline tiles.
   Race-level numbers come from the merged races, so they move with live data. */
import { useMemo } from "react";
import { useInView } from "../hooks/useInView";
import { formatNumber, monthYear, snapshot } from "../lib/data";
import { heroNumbers } from "../lib/stats";
import type { LiveTyping, RaceRow } from "../lib/types";
import { CountUp } from "./CountUp";

interface HeroProps {
	races: RaceRow[];
	profile: LiveTyping["profile"];
}

/** Headline: first-100 vs last-100 average, best race, accuracy, hours and wins. */
export function Hero({ races, profile }: HeroProps) {
	const [ref, inView] = useInView<HTMLDivElement>(0.3);
	const h = useMemo(() => heroNumbers(races), [races]);
	// The profile counts every race ever, even ones older than the live window, so it wins.
	const total = Math.max(h.races, profile?.races ?? 0);
	const wins = Math.max(h.wins, profile?.wins ?? 0);
	const lastYear = races[races.length - 1][1].slice(0, 4);
	const tiles = [
		{ value: h.best, decimals: 1, label: `best race, ${monthYear(h.bestDate)}` },
		{ value: h.acc, decimals: 1, suffix: "%", label: "accuracy" },
		{ value: Math.round(snapshot.summary.hours), decimals: 0, suffix: " h", label: "spent racing" },
		{ value: wins, decimals: 0, label: "races won" },
	];

	return (
		<header ref={ref} className="pt-14 sm:pt-20">
			<p className="mb-4 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-ink-muted">
				TypeRacer · {races[0][1].slice(0, 4)} → {lastYear}
			</p>
			<h1 className="max-w-[52rem] font-display text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.015em] text-ink">
				Twelve years of typing, one race at a time.
			</h1>
			<p className="mt-5 max-w-[40rem] text-[1.06rem] leading-[1.65] text-ink-soft [&_b]:font-semibold [&_b]:text-ink">
				I race on TypeRacer because I enjoy it. Every race is logged down to the keystroke, so this page is built
				from all of them: <b>{formatNumber(total)} races</b> and{" "}
				<b>{(snapshot.summary.chars / 1e6).toFixed(2)} million characters</b>.
			</p>

			<div
				className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-display font-semibold tabular-nums"
				aria-label={`Average speed went from ${h.first100} to ${h.last100} words per minute`}
			>
				<span className="text-[clamp(3.5rem,11vw,7.5rem)] leading-[0.9] text-ink-muted" aria-hidden>
					<CountUp value={h.first100} active={inView} />
				</span>
				<span className="text-[clamp(1.75rem,5vw,3.5rem)] text-ink-muted" aria-hidden>
					→
				</span>
				<span className="text-[clamp(3.5rem,11vw,7.5rem)] leading-[0.9] text-ink" aria-hidden>
					<CountUp value={h.last100} active={inView} />
				</span>
				<span className="font-body text-[1.25rem] font-medium text-ink-muted" aria-hidden>
					WPM
				</span>
			</div>
			<p className="mt-2 flex gap-7 text-[0.8rem] text-ink-muted" aria-hidden>
				<span>first 100 races</span>
				<span>last 100 races</span>
			</p>

			<dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
				{tiles.map((t) => (
					<div key={t.label} className="flex flex-col-reverse bg-paper px-4 py-4">
						<dt className="text-[0.8rem] text-ink-muted">{t.label}</dt>
						<dd className="font-display text-[1.6rem] font-semibold leading-tight tabular-nums text-ink">
							<CountUp value={t.value} active={inView} decimals={t.decimals} suffix={t.suffix} />
						</dd>
					</div>
				))}
			</dl>
		</header>
	);
}
