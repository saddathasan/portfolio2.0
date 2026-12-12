/* Hero counters: tick from zero to the target once, the first time they are visible. */
import { useEffect, useRef, useState } from "react";
import { tween } from "../lib/motion";

/** Animated value of `target` once `active`; later target changes (live data) jump straight there. */
export function useCountUp(target: number, active: boolean, ms = 900): number {
	const [value, setValue] = useState(0);
	const played = useRef(false);

	useEffect(() => {
		if (!active) return;
		if (played.current) {
			setValue(target);
			return;
		}
		played.current = true;
		return tween(ms, (t) => setValue(target * t));
	}, [active, target, ms]);

	return value;
}
