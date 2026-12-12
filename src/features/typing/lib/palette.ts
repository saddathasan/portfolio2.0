/* Chart colours for /typing in both GUI themes. SVG marks need concrete colours (colour
   scales interpolate them), so these mirror the elegant.css paper and ink tokens. */
import { useGuiTheme } from "@/features/elegant/lib/gui-theme";

/** Every colour a typing chart paints with. */
export interface Palette {
	ink: string;
	ink2: string;
	/** Main series: now, latest, after. */
	s1: string;
	/** Personal best. */
	s2: string;
	/** Then: first attempt, before a break. */
	past: string;
	/** Single races behind the average line. */
	dot: string;
	/** The 30 to 60 WPM band and reference rules. */
	band: string;
	rule: string;
	grid: string;
	/** Thin connectors and the 10th to 90th percentile whisker. */
	soft: string;
	/** Empty calendar week. */
	cell: string;
	calendar: [string, string];
	keys: [string, string];
	eras: [string, string, string, string];
	halo: string;
}

const light: Palette = {
	ink: "#1a1714",
	ink2: "#4b463f",
	s1: "#2470d6",
	s2: "#e8692a",
	past: "#a39d92",
	dot: "#c4bdb0",
	band: "#efe7d6",
	rule: "#c2b8a2",
	grid: "#e8e0cf",
	soft: "#c9dcf5",
	cell: "#ede6d7",
	calendar: ["#cfe0f8", "#1b5fb8"],
	keys: ["#fbf8f1", "#79a9e8"],
	eras: ["#c8dcf6", "#8ab6ee", "#4a8ce0", "#1b5fb8"],
	halo: "#f9f4ea",
};

const dark: Palette = {
	ink: "#e9ebef",
	ink2: "#b6bac3",
	s1: "#5ea3f2",
	s2: "#f5894f",
	past: "#7e828c",
	dot: "#454a56",
	band: "#252935",
	rule: "#4a4f5c",
	grid: "#2a2d36",
	soft: "#2b4466",
	cell: "#23262f",
	calendar: ["#203752", "#78b6ff"],
	keys: ["#22252e", "#2d65b0"],
	eras: ["#3b5f8f", "#4f86cc", "#79b2f5", "#c3defc"],
	halo: "#1a1c23",
};

/** The palette for the active GUI theme; charts rebuild when it flips. */
export function usePalette(): Palette {
	return useGuiTheme() === "dark" ? dark : light;
}
