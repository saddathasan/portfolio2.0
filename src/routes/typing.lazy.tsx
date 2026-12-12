import { createLazyFileRoute } from "@tanstack/react-router";
import { TypingStory } from "@/features/typing/components/TypingStory";

export const Route = createLazyFileRoute("/typing")({
	component: TypingStory,
});
