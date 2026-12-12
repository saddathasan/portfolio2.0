// Lazy half of /typing: the typing story page, code-split with TanStack Charts and the race data.
import { createLazyFileRoute } from "@tanstack/react-router";
import { TypingStory } from "@/features/typing/components/TypingStory";

export const Route = createLazyFileRoute("/typing")({
	component: TypingStory,
});
