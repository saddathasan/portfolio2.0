import {
	experience,
	companyPeriod,
	formatPeriod,
	type Company,
	type Role,
} from "@/data/site";

// One role's highlights and stack line. Shared by single- and multi-role companies.
function RoleDetails({ role }: { role: Role }) {
	const highlights = role.highlights ?? [];
	const tech = role.technologies ?? [];
	return (
		<>
			{highlights.length ? (
				<ul className="mt-3 space-y-2 border-l border-line pl-4">
					{highlights.map((h) => (
						<li
							key={h.slice(0, 32)}
							className="text-[0.92rem] leading-[1.6] text-ink-soft"
						>
							{h}
						</li>
					))}
				</ul>
			) : null}
			{tech.length ? (
				<p className="mt-3 text-[0.8rem] leading-[1.6] text-ink-muted">
					{tech.join("  ·  ")}
				</p>
			) : null}
		</>
	);
}

// One company: name + span, an optional note, then each role newest-first with
// its own dates, highlights and stack, so a promotion history reads top-down.
function CompanyItem({ company }: { company: Company }) {
	const span = companyPeriod(company);
	const roles = [...company.roles].reverse();
	const multiRole = roles.length > 1;

	return (
		<div className="border-t border-line py-6">
			<div className="flex items-baseline justify-between gap-4">
				<h3 className="font-display text-[1.08rem] font-medium text-ink">
					{company.company}
				</h3>
				{span ? (
					<span className="shrink-0 text-[0.82rem] tabular-nums text-ink-muted">
						{span}
					</span>
				) : null}
			</div>

			{company.formerName ? (
				<p className="mt-0.5 text-[0.8rem] text-ink-muted">
					formerly {company.formerName}
				</p>
			) : null}

			{company.note ? (
				<p className="mt-1 text-[0.85rem] italic text-ink-muted">
					{company.note}
				</p>
			) : null}

			{roles.map((role) => {
				const period = multiRole ? formatPeriod(role.start, role.end) : "";
				return (
					<div key={role.title} className={multiRole ? "mt-5" : "mt-1"}>
						<div className="flex items-baseline justify-between gap-4 text-[0.95rem]">
							<span className="text-ink-soft">
								{role.title}
								{role.type ? (
									<span className="text-ink-muted"> · {role.type}</span>
								) : null}
							</span>
							{period ? (
								<span className="shrink-0 tabular-nums text-ink-muted">
									{period}
								</span>
							) : null}
						</div>
						<RoleDetails role={role} />
					</div>
				);
			})}
		</div>
	);
}

// Content only — Section shell applied by the registry.
export function ExperienceSection() {
	return (
		<div>
			{experience.map((company) => (
				<CompanyItem key={company.id} company={company} />
			))}
		</div>
	);
}
