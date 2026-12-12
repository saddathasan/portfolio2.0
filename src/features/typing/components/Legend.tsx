/* Chart key: a row of swatches with labels, wrapping on narrow screens. */

/** How a swatch is drawn: a line, a dot, or a square. */
export interface LegendItem {
	label: string;
	color: string;
	shape?: "line" | "dot" | "square" | "dash";
}

const SHAPE = {
	line: "h-0.5 w-[18px]",
	dash: "h-0.5 w-[18px]",
	dot: "h-2 w-2 rounded-full",
	square: "h-2.5 w-2.5 rounded-sm",
};

/** Renders a legend for the chart that follows it. */
export function Legend({ items }: { items: LegendItem[] }) {
	return (
		<div className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.8rem] text-ink-soft">
			{items.map(({ label, color, shape = "line" }) => (
				<span key={label} className="inline-flex items-center gap-1.5">
					<i
						aria-hidden
						className={`inline-block ${SHAPE[shape]}`}
						style={{
							background:
								shape === "dash" ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` : color,
						}}
					/>
					{label}
				</span>
			))}
		</div>
	);
}
