import { WorkRow } from "../primitives/WorkRow";
import { projects } from "@/data/site";

// Featured projects in lead order, each with its description and stack. Content
// only — this is the single-page site; curate via `featured` and `order`.
const featured = projects
	.filter((p) => p.featured)
	.sort((a, b) => a.order - b.order);

export function WorkSection() {
	return (
		<ul>
			{featured.map((p) => (
				<li key={p.id}>
					<WorkRow
						title={p.title}
						note={p.tagline}
						meta={p.period ?? p.impact.split(/[,•]/)[0].trim()}
						description={p.description}
						tech={p.technologies}
						href={p.liveUrl ?? p.sourceUrl ?? undefined}
					/>
				</li>
			))}
		</ul>
	);
}
