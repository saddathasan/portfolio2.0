/* A number that ticks up from zero the first time it is shown. */
import { useCountUp } from "../hooks/useCountUp";
import { formatNumber } from "../lib/data";

/** Animated `value`, formatted with `decimals` places and an optional suffix. */
export function CountUp({ value, active, decimals = 1, suffix = "" }: { value: number; active: boolean; decimals?: number; suffix?: string }) {
	const shown = useCountUp(value, active);
	return (
		<>
			{formatNumber(shown, decimals)}
			{suffix}
		</>
	);
}
