interface WorkRowProps {
	title: string;
	note: string;
	/** Optional impact metric, shown small + muted on the right. */
	meta?: string;
	/** Optional longer description shown under the title row. */
	description?: string;
	/** Optional stack line shown under the description. */
	tech?: string[];
	href?: string;
}

// One project row: title (left) + terse note & optional metric (right), then an
// optional description and stack line. Links out when an href exists; an arrow
// reveals on hover. Hairline-separated, monochrome.
export function WorkRow({ title, note, meta, description, tech, href }: WorkRowProps) {
	const external = href?.startsWith("http");
	const Tag = href ? "a" : "div";
	return (
		<Tag
			href={href}
			target={external ? "_blank" : undefined}
			rel={external ? "noreferrer" : undefined}
			className="group block border-t border-line py-4 transition-colors hover:border-line-strong"
		>
			<div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1">
				<span className="font-display text-[1.08rem] font-medium text-ink">
					{title}
					{href ? (
						<span className="ml-2 inline-block translate-x-0 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100">
							↗
						</span>
					) : null}
				</span>
				<span className="row-start-2 text-[0.92rem] text-ink-soft md:row-start-1">
					{note}
				</span>
				{meta ? (
					<span className="col-start-2 row-start-1 text-right text-[0.82rem] tabular-nums text-ink-muted">
						{meta}
					</span>
				) : null}
			</div>
			{description ? (
				<p className="mt-3 max-w-[62ch] text-[0.92rem] leading-[1.6] text-ink-soft">
					{description}
				</p>
			) : null}
			{tech?.length ? (
				<p className="mt-2 text-[0.8rem] leading-[1.6] text-ink-muted">
					{tech.join("  ·  ")}
				</p>
			) : null}
		</Tag>
	);
}
