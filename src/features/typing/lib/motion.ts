/* Tiny animation helpers for /typing: one ease-out curve and a frame loop that
   finishes instantly when the visitor prefers reduced motion. */

/** True when the visitor asked the OS for less motion; read at call time, never cached. */
export const reducedMotion = () =>
	typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Cubic ease-out: fast start, gentle landing. */
export const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Calls `step` with eased progress (0 to 1) each frame for `ms`; returns a cancel function. */
export function tween(ms: number, step: (t: number) => void): () => void {
	if (reducedMotion()) {
		step(1);
		return () => {};
	}
	let raf = 0;
	const t0 = performance.now();
	const frame = (now: number) => {
		const t = Math.min(1, (now - t0) / ms);
		step(easeOut(t));
		if (t < 1) raf = requestAnimationFrame(frame);
	};
	raf = requestAnimationFrame(frame);
	return () => cancelAnimationFrame(raf);
}
