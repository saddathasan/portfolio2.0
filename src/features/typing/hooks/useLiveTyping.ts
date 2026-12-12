/* Live layer for /typing: merges races newer than the snapshot from /api/typing and
   exposes a throttled refresh. Failures are silent; the snapshot is always a valid page. */
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchLiveTyping, type LiveResult } from "../lib/live";
import { mergeRaces } from "../lib/stats";
import type { RaceRow } from "../lib/types";

/** "idle" after any settled fetch, "throttled" when a forced refresh was refused. */
export type LiveStatus = "idle" | "loading" | "throttled";

/** Base races merged with live ones, the latest live payload, and a refresh action. */
export function useLiveTyping(base: RaceRow[]) {
	const [live, setLive] = useState<LiveResult | null>(null);
	const [status, setStatus] = useState<LiveStatus>("loading");

	const load = useCallback(async (fresh: boolean) => {
		setStatus("loading");
		try {
			const result = await fetchLiveTyping(fresh);
			setLive(result);
			setStatus(result.throttled ? "throttled" : "idle");
		} catch {
			setStatus("idle");
		}
	}, []);

	useEffect(() => {
		void load(false);
	}, [load]);

	const races = useMemo(() => (live ? mergeRaces(base, live.races) : base), [base, live]);
	const refresh = useCallback(() => load(true), [load]);
	return { races, live, status, refresh };
}
