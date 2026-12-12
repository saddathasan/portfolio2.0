/// <reference types="@cloudflare/workers-types" />
/* Cloudflare Pages Function: my live TypeRacer races for /typing. The browser may only talk
   to our own origin (CSP connect-src 'self'), so this proxies two public, keyless endpoints,
   trims them to LiveTyping, and caches the result at the edge for an hour. */
import { freshAllowed, normaliseGames, normaliseProfile } from "../../src/features/typing/lib/live-normalize";
import type { LiveTyping } from "../../src/features/typing/lib/types";

const PLAYER = "tr:saddathasan";
const GAMES_URL = `https://data.typeracer.com/games?playerId=${PLAYER}&universe=play&n=1000`;
const USER_URL = `https://data.typeracer.com/users?id=${PLAYER}&universe=play`;
const EDGE_TTL_S = 3600;
const FRESH_TTL_S = 300;

const json = (body: unknown, status: number, cacheControl = "no-cache") =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json", "cache-control": cacheControl },
	});

// The browser always revalidates; the edge copy below is what saves TypeRacer the traffic.
const toClient = async (cached: Response, throttled: boolean) =>
	json({ ...((await cached.json()) as LiveTyping), ...(throttled ? { throttled } : {}) }, 200);

export const onRequestGet: PagesFunction = async ({ request, waitUntil }) => {
	// ponytail: the Cache API is per data centre, so the hour cache and the 5-minute refresh
	// throttle are per colo too. Good enough for one public page; move to KV if it ever matters.
	const cache = caches.default;
	const dataKey = new Request(new URL("/api/typing", request.url).toString());
	const freshKey = new Request(new URL("/api/typing?last-fresh", request.url).toString());
	const wantsFresh = new URL(request.url).searchParams.has("fresh");

	try {
		let throttled = false;
		if (wantsFresh) {
			const lock = await cache.match(freshKey);
			throttled = !freshAllowed(lock ? Number(await lock.text()) : null, Date.now());
		}
		if (!wantsFresh || throttled) {
			const hit = await cache.match(dataKey);
			if (hit) return toClient(hit, throttled);
		}

		const [gamesRes, userRes] = await Promise.all([
			fetch(GAMES_URL, { signal: AbortSignal.timeout(8000) }),
			fetch(USER_URL, { signal: AbortSignal.timeout(8000) }).catch(() => null),
		]);
		// 424, not 502: Cloudflare swaps a 502 body for its own error page (see github.ts).
		if (!gamesRes.ok) return json({ error: `TypeRacer games ${gamesRes.status}` }, 424);

		const body: LiveTyping = {
			fetchedAt: new Date().toISOString(),
			profile: userRes?.ok ? normaliseProfile(await userRes.json().catch(() => null)) : null,
			races: normaliseGames(await gamesRes.json()),
		};
		waitUntil(cache.put(dataKey, json(body, 200, `public, max-age=${EDGE_TTL_S}`)));
		if (wantsFresh) {
			const stamp = new Response(String(Date.now()), { headers: { "cache-control": `public, max-age=${FRESH_TTL_S}` } });
			waitUntil(cache.put(freshKey, stamp));
		}
		return json(body, 200);
	} catch (err) {
		// Timeouts, bad JSON, cache errors: answer with a readable error, never an uncaught throw.
		return json({ error: "TypeRacer unavailable", message: err instanceof Error ? err.message : String(err) }, 424);
	}
};
