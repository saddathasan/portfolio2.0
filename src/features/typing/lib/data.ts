/* The committed typing snapshot, typed. Imported only by the lazy /typing route, so the
   race array never lands in another route's bundle. */
import typing from "@/data/typing/typing.json";
import type { TypingSnapshot } from "./types";

/** Everything scripts/typing/build_typing.py produced from my last full export. */
export const snapshot = typing as unknown as TypingSnapshot;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2023-06-01" -> "June 2023", or "Jun 2023" when `short`. */
export function monthYear(date: string, short = false): string {
	const m = MONTHS[Number(date.slice(5, 7)) - 1];
	return `${short ? m.slice(0, 3) : m} ${date.slice(0, 4)}`;
}

// toLocaleString builds a new formatter per call, which showed up in profiles when count-ups
// format every frame; one cached Intl.NumberFormat per precision is far cheaper.
const formatters = new Map<number, Intl.NumberFormat>();

/** Shared number formatting: thousands separators, exactly `decimals` places. */
export function formatNumber(x: number, decimals = 0): string {
	let f = formatters.get(decimals);
	if (!f) formatters.set(decimals, (f = new Intl.NumberFormat("en", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })));
	return f.format(x);
}
