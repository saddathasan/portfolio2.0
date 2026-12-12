import { createFileRoute } from "@tanstack/react-router";

// Component lives in typing.lazy.tsx so the charts and the race data code-split
// out of every other route's bundle.
export const Route = createFileRoute("/typing")({});
