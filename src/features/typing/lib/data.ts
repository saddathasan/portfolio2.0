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

/** Shared number formatting: thousands separators, exactly `decimals` places.
    toFixed plus a regex, not Intl: count-ups call this every frame and Intl showed up in profiles. */
export function formatNumber(x: number, decimals = 0): string {
	const [int, frac] = x.toFixed(decimals).split(".");
	return int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? `.${frac}` : "");
}
