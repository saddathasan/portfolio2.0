/* Client side of /api/typing: fetches the normalised live races. Any failure throws, and
   the page keeps showing the committed snapshot. */
import type { LiveTyping } from "./types";

/** The function's response; `throttled` means a forced refresh was refused and cache served. */
export type LiveResult = LiveTyping & { throttled?: boolean };

/** Fetches live races; `fresh` asks the edge to skip its hour cache (throttled server-side). */
export async function fetchLiveTyping(fresh = false): Promise<LiveResult> {
	const res = await fetch(fresh ? "/api/typing?fresh=1" : "/api/typing", { headers: { accept: "application/json" } });
	if (!res.ok) throw new Error(`/api/typing answered ${res.status}`);
	// Under plain `vite` the SPA fallback answers with HTML, so json() throws here too.
	const body = (await res.json()) as LiveResult;
	if (!Array.isArray(body?.races) || typeof body.fetchedAt !== "string") throw new Error("/api/typing: unexpected shape");
	return body;
}
