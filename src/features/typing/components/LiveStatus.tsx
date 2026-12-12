/* One quiet line under the hero: how fresh the live races are, a Refresh button, and
   the reminder that keystroke chapters come from the last full export. */
import { useEffect, useState } from "react";
import type { LiveStatus as Status } from "../hooks/useLiveTyping";
import type { LiveResult } from "../lib/live";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const ago = (iso: string, now: number) => {
	const min = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
	if (min < 1) return "just now";
	if (min < 60) return `${min} minute${min === 1 ? "" : "s"} ago`;
	const h = Math.floor(min / 60);
	return `${h} hour${h === 1 ? "" : "s"} ago`;
};

interface LiveStatusProps {
	live: LiveResult | null;
	status: Status;
	onRefresh: () => void;
	/** Date of the last full export, YYYY-MM-DD. */
	snapshotDate: string;
}

/** Freshness, refresh and the snapshot note; shows only the note when live data is unavailable. */
export function LiveStatus({ live, status, onRefresh, snapshotDate }: LiveStatusProps) {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), 30_000);
		return () => clearInterval(id);
	}, []);
	const [y, m, d] = snapshotDate.split("-").map(Number);

	return (
		<div className="mt-4 space-y-1 text-[0.8rem] text-ink-muted" aria-live="polite">
			{live ? (
				<p className="flex flex-wrap items-center gap-x-3">
					<span>Race numbers updated {ago(live.fetchedAt, now)}.</span>
					<button
						type="button"
						onClick={onRefresh}
						disabled={status === "loading"}
						className="gui-link text-ink-soft disabled:cursor-default disabled:opacity-60"
					>
						{status === "loading" ? "Checking TypeRacer…" : "Refresh"}
					</button>
					{status === "throttled" ? <span>Already fresh. Try again in a few minutes.</span> : null}
				</p>
			) : null}
			<p>
				Keystroke charts use my last full export, {d} {MONTHS[m - 1]} {y}.
			</p>
		</div>
	);
}
