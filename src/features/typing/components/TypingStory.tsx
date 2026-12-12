/* The /typing page: twelve years of TypeRacer told in nine chapters. Race-level chapters
   use the snapshot merged with live races; keystroke chapters use the snapshot only. */
import "@/features/elegant/elegant.css";
import "../typing.css";
import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "@/features/elegant/components/ThemeToggle";
import { guiRootClass, useGuiTheme } from "@/features/elegant/lib/gui-theme";
import { rememberMode } from "@/shared/lib/mode";
import { SEO } from "@/shared/seo/SEO";
import { useLiveTyping } from "../hooks/useLiveTyping";
import { snapshot } from "../lib/data";
import { Climb } from "./Climb";
import { Findings } from "./Findings";
import { GhostRace } from "./GhostRace";
import { Hero } from "./Hero";
import { KeyboardHeatmap } from "./KeyboardHeatmap";
import { LiveStatus } from "./LiveStatus";
import { PracticeCalendar } from "./PracticeCalendar";
import { SameQuote } from "./SameQuote";
import { TimeOff } from "./TimeOff";
import { UnderTheHood } from "./UnderTheHood";
import { YearRanges } from "./YearRanges";

// Slim top bar, the same chrome as the blog and git-profile pages.
function TypingTopBar() {
	return (
		<div className="sticky top-0 z-20 border-b border-line bg-[var(--surface-nav)] backdrop-blur-md">
			<nav className="mx-auto flex max-w-[66rem] items-center justify-between px-4 py-3.5 text-[0.85rem] sm:px-6">
				<Link to="/home" className="font-display font-medium tracking-[-0.01em] text-ink">
					Saddat Hasan
				</Link>
				<div className="flex items-center gap-x-5">
					<Link to="/home" className="gui-link text-ink-soft">
						← Home
					</Link>
					<Link to="/" onClick={() => rememberMode("terminal")} className="gui-link text-ink-muted">
						terminal ↗
					</Link>
					<ThemeToggle className="-mr-1" />
				</div>
			</nav>
		</div>
	);
}

/** The whole typing story page, themed like the rest of the GUI. */
export function TypingStory() {
	const theme = useGuiTheme();
	const { races, live, status, refresh } = useLiveTyping(snapshot.races);

	return (
		<div className={guiRootClass(theme, "typing-root min-h-screen overflow-x-clip")}>
			<SEO
				path="/typing"
				title="Typing"
				description="Twelve years of my TypeRacer races, from 26 to 66 WPM: ghost replays, practice, mistakes and rhythm, built from my keystroke logs."
			/>
			<TypingTopBar />
			<main id="main-content" tabIndex={-1} className="mx-auto max-w-[66rem] px-4 pb-24 focus:outline-none sm:px-6">
				<Hero races={races} profile={live?.profile ?? null} />
				<LiveStatus live={live} status={status} onRefresh={refresh} snapshotDate={snapshot.summary.last} />
				<GhostRace />
				<Climb races={races} />
				<PracticeCalendar races={races} />
				<YearRanges races={races} />
				<SameQuote />
				<UnderTheHood />
				<KeyboardHeatmap />
				<TimeOff />
				<Findings />
			</main>
			<footer className="border-t border-line">
				<div className="mx-auto max-w-[66rem] px-4 py-8 text-[0.8rem] leading-[1.6] text-ink-muted sm:px-6">
					Data: my TypeRacer race history export, keystroke logs included, plus newer races from TypeRacer's public
					data. Times are Dhaka time. Built with TanStack Charts.
				</div>
			</footer>
		</div>
	);
}
