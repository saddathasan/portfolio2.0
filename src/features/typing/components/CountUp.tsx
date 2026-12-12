/* A number that ticks up from zero the first time it is shown. */
import { useCallback, useRef } from "react";
import { useCountUp } from "../hooks/useCountUp";
import { formatNumber } from "../lib/data";

/** Animated `value`, formatted with `decimals` places and an optional suffix. */
export function CountUp({ value, active, decimals = 1, suffix = "" }: { value: number; active: boolean; decimals?: number; suffix?: string }) {
	const ref = useRef<HTMLSpanElement>(null);
	const format = useCallback((x: number) => formatNumber(x, decimals) + suffix, [decimals, suffix]);
	useCountUp(ref, value, active, format);
	// React only ever renders the zero state; the hook owns the text after that, so a
	// re-render with a new value never flashes the final number before the tween.
	return <span ref={ref}>{format(0)}</span>;
}
