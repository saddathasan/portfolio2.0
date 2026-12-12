/* Once-only visibility: flips to true the first time an element is mostly on screen,
   then stops observing. Charts and replays use it to start exactly once. */
import { useEffect, useRef, useState } from "react";

/** Returns a ref and whether its element has been seen (`threshold` of it visible).
    A positive bottom `rootMargin` fires early, to prepare heavy work just before it shows. */
export function useInView<T extends Element>(threshold = 0.25, rootMargin = "0px 0px -8% 0px") {
	const ref = useRef<T>(null);
	const [seen, setSeen] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el || seen) return;
		if (typeof IntersectionObserver === "undefined") {
			setSeen(true);
			return;
		}
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setSeen(true);
					io.disconnect();
				}
			},
			// The default bottom margin waits until the element clears the last few percent of the viewport.
			{ threshold, rootMargin },
		);
		io.observe(el);
		return () => io.disconnect();
	}, [threshold, rootMargin, seen]);

	return [ref, seen] as const;
}
