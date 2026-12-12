/* Segmented two-or-more-way switch used beside chapter headings (learning curve, key metric). */

interface ToggleProps<T extends string> {
	label: string;
	value: T;
	options: { value: T; label: string }[];
	onChange: (value: T) => void;
}

/** A pressed-button group; one option is always active. */
export function Toggle<T extends string>({ label, value, options, onChange }: ToggleProps<T>) {
	return (
		<div role="group" aria-label={label} className="inline-flex rounded-lg border border-line p-0.5 text-[0.8rem]">
			{options.map((o) => (
				<button
					key={o.value}
					type="button"
					aria-pressed={o.value === value}
					onClick={() => onChange(o.value)}
					className={`rounded-md px-3 py-1 transition-colors ${
						o.value === value ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"
					}`}
				>
					{o.label}
				</button>
			))}
		</div>
	);
}
