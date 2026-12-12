/* Mount point for every animated typing chart: reserves its height, waits until it is
   scrolled into view, then mounts TanStack Charts with the motion renderer once. */
import { useEffect, useMemo } from "react";
import type { ChartValue, DomChartDefinition } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react/core";
import { motion } from "@tanstack/charts/motion";
import { useInView } from "../hooks/useInView";

interface ChartFrameProps<TDatum, TX extends ChartValue, TY extends ChartValue> {
	definition: DomChartDefinition<TDatum, TX, TY>;
	height: number;
	label: string;
	/** Called once, when the chart first mounts (used to start follow-up motion). */
	onVisible?: () => void;
}

/** A chart that animates in on first view; motion snaps to the end under reduced motion. */
export function ChartFrame<TDatum, TX extends ChartValue, TY extends ChartValue>({
	definition,
	height,
	label,
	onVisible,
}: ChartFrameProps<TDatum, TX, TY>) {
	const [ref, inView] = useInView<HTMLDivElement>();
	// Subtle and short: 600 ms ease-out for entrances and keyed updates alike.
	const renderer = useMemo(() => motion({ transition: { type: "tween", duration: 600, easing: "ease-out" } }), []);

	useEffect(() => {
		if (inView) onVisible?.();
		// eslint-disable-next-line react-hooks/exhaustive-deps -- fire once, on the first view
	}, [inView]);

	return (
		<div ref={ref} style={{ minHeight: height }} className="w-full text-ink-muted">
			{inView ? <Chart definition={definition} renderer={renderer} height={height} ariaLabel={label} /> : null}
		</div>
	);
}
