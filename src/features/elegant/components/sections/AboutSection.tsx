import { profile } from "@/data/site";

// Content only — Section shell applied by the registry. Bio, then the "what I do" list.
export function AboutSection() {
	return (
		<div className="max-w-[54ch] text-[1.02rem] leading-[1.75] text-ink-soft">
			<div className="space-y-5">
				{profile.bio.map((paragraph) => (
					<p key={paragraph.slice(0, 24)}>{paragraph}</p>
				))}
			</div>
			<h3 className="mt-10 text-[0.82rem] uppercase tracking-[0.12em] text-ink-muted">
				What I do
			</h3>
			<ul className="mt-3 space-y-1.5">
				{profile.focus.map((item) => (
					<li key={item} className="flex gap-3">
						<span className="text-ink-muted">·</span>
						<span>{item}</span>
					</li>
				))}
			</ul>
		</div>
	);
}
