/* Layout for one numbered chapter of the typing story: eyebrow, heading with an optional
   control beside it, then the claim, chart and source as composable parts. */
import type { ReactNode } from "react";

interface ChapterProps {
	n: string;
	eyebrow: string;
	title: string;
	/** A control shown beside the heading, e.g. a toggle. */
	aside?: ReactNode;
	children: ReactNode;
	id?: string;
}

/** One chapter section; compose with Chapter.Claim and Chapter.Source. */
export function Chapter({ n, eyebrow, title, aside, children, id }: ChapterProps) {
	return (
		<section id={id} className="mt-24 scroll-mt-24 sm:mt-32">
			<p className="mb-3 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-ink-muted">
				<span className="tabular-nums">{n}</span> · {eyebrow}
			</p>
			<div className="flex flex-wrap items-end justify-between gap-4">
				<h2 className="max-w-[40rem] font-display text-[clamp(1.5rem,3.2vw,2rem)] font-semibold leading-[1.1] tracking-[-0.015em] text-ink">
					{title}
				</h2>
				{aside}
			</div>
			{children}
		</section>
	);
}

/** The chapter's one-paragraph claim; <b> marks the numbers worth reading. */
Chapter.Claim = function Claim({ children, className = "" }: { children: ReactNode; className?: string }) {
	return (
		<p className={`mb-6 mt-3 max-w-[40rem] leading-[1.65] text-ink-soft [&_b]:font-semibold [&_b]:text-ink ${className}`}>
			{children}
		</p>
	);
};

/** A small source or caveat line under a chart. */
Chapter.Source = function Source({ children }: { children: ReactNode }) {
	return <p className="mt-3 text-[0.75rem] leading-[1.5] text-ink-muted [&_a]:underline">{children}</p>;
};
