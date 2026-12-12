/* One lane of the ghost race: the quote with what has been typed so far laid over it,
   wrong characters highlighted, a caret, and a progress bar. */
import { correctPrefix, wpmFor } from "../lib/replay";

const TONE = {
	past: { ok: "text-ink-muted", bar: "bg-[var(--t-past)]", caret: "bg-[var(--t-past)]" },
	now: { ok: "text-ink", bar: "bg-[var(--t-s1)]", caret: "bg-[var(--t-s1)]" },
	you: { ok: "text-ink", bar: "bg-[var(--t-s2)]", caret: "bg-[var(--t-s2)]" },
};

interface LaneProps {
	title: string;
	meta?: string;
	text: string;
	typed: string;
	ms: number;
	tone: keyof typeof TONE;
	/** The recorded race's own WPM, shown once the lane finishes. */
	finalWpm?: number;
}

/** Renders the typed buffer against the quote; the stats line reads live WPM until done. */
export function Lane({ title, meta, text, typed, ms, tone, finalWpm }: LaneProps) {
	const t = TONE[tone];
	const ok = correctPrefix([...typed], text);
	const done = ok === text.length;
	const stats =
		done && finalWpm !== undefined
			? `${finalWpm} WPM · ${(ms / 1000).toFixed(1)} s`
			: `${(ms / 1000).toFixed(1)} s · ${wpmFor(ok, ms).toFixed(0)} WPM`;

	return (
		<div className="border-dashed border-line-strong py-4 first:pt-0 [&+&]:border-t">
			<div className="mb-1.5 flex justify-between gap-3 text-[0.8rem] tabular-nums text-ink-muted">
				<span>
					<b className="font-semibold text-ink">{title}</b>
					{meta ? ` · ${meta}` : null}
				</span>
				<span>{stats}</span>
			</div>
			<p className="min-h-[3.3em] break-words font-mono text-[0.95rem] leading-[1.65] text-[var(--t-rest)] sm:text-[1.05rem]">
				{/* The correct prefix is one text node; only the few characters after it get their own
				    spans, so a frame costs a handful of nodes instead of one per character. */}
				<span className={t.ok}>{typed.slice(0, ok)}</span>
				{[...typed.slice(ok)].map((c, k) =>
					c === text[ok + k] ? (
						<span key={k} className={t.ok}>
							{c}
						</span>
					) : (
						<span key={k} className="rounded-sm bg-[var(--t-err)] text-white">
							{c === " " ? "·" : c}
						</span>
					),
				)}
				{done ? null : <span aria-hidden className={`typing-caret ${t.caret}`} />}
				{text.slice(typed.length)}
			</p>
			<div className="mt-2 h-[3px] overflow-hidden rounded bg-line">
				<i className={`block h-full ${t.bar}`} style={{ width: `${(100 * ok) / text.length}%` }} />
			</div>
		</div>
	);
}
