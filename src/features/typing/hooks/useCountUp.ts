/* Hero counters: tick from zero to the target once, the first time they are visible.
   Frames write straight into the element, so the count-up never re-renders React. */
import { useEffect, useRef, type RefObject } from "react";
import { tween } from "../lib/motion";

/** Animates `format(value)` into `ref` once `active`; later value changes (live data) jump straight there.
    The 900 ms run starts only on first view, so it never runs off-screen long enough to need pausing. */
export function useCountUp(ref: RefObject<HTMLElement>, value: number, active: boolean, format: (x: number) => string, ms = 900) {
	const played = useRef(false);

	useEffect(() => {
		const el = ref.current;
		if (!el || !active) return;
		const show = (x: number) => {
			el.textContent = format(x);
		};
		if (played.current) {
			show(value);
			return;
		}
		played.current = true;
		return tween(ms, (t) => show(value * t));
	}, [ref, value, active, format, ms]);
}
