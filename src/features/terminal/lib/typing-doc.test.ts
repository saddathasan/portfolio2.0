// Checks typing.md's numbers and bars, and that the typing files and commands are wired up.
import { describe, expect, it, vi } from "vitest";
import typing from "@/data/typing/typing.json";
import type { TypingSnapshot } from "@/features/typing/lib/types";
import { findCommand, commands } from "../engine/registry";
import type { CommandContext } from "../engine/types";
import { initialFileSystem, resolvePath } from "./terminal";
import { typingMarkdown } from "./typing-doc";

const snap = typing as unknown as TypingSnapshot;
const md = typingMarkdown();

describe("typing.md", () => {
	it("quotes the snapshot's headline numbers", () => {
		expect(md).toContain("7,689 races, 1.84 million characters");
		expect(md).toContain("- Best race: 99.2 WPM (June 2023)");
		expect(md).toContain("- Now: 65.8 WPM");
		expect(md).toContain("- At the start: 25.9 WPM");
		expect(md).toContain("- Races won: 1,449");
	});

	it("draws one bar per year with 20+ races, one block per 4 WPM", () => {
		const shown = snap.years.filter((y) => y.races >= 20);
		for (const y of shown) {
			expect(md).toContain(`${y.y}  ${y.med.toFixed(1).padStart(4)}  ${"█".repeat(Math.round(y.med / 4))}\n`);
		}
		expect(md).not.toMatch(/^2014 /m);
	});

	it("points to replay and open typing", () => {
		expect(md).toContain("'replay'");
		expect(md).toContain("'open typing'");
	});
});

describe("typing in the terminal", () => {
	const ctx = (over: Partial<CommandContext> = {}): CommandContext => ({
		input: "", args: [], argStr: "", currentPath: [], fileSystem: initialFileSystem, commands, history: [],
		setPath: vi.fn(), clear: vi.fn(), navigate: vi.fn(), openUrl: vi.fn(), ...over,
	});

	it("puts typing.md in the root and lists it", () => {
		expect(resolvePath([], "typing.md", initialFileSystem).node?.content).toEqual({ displayType: "markdown", text: md });
		expect(findCommand("ls")!.run(ctx())).toContain("typing.md");
	});

	it("`typing` prints the same text as `cat typing.md`", () => {
		expect(findCommand("typing")!.run(ctx())).toEqual(findCommand("cat")!.run(ctx({ argStr: "typing.md" })));
	});

	it("`replay` hands the best race to the replay view", () => {
		const out = findCommand("replay")!.run(ctx()) as { displayType: string; record: { n: number } };
		expect(out).toMatchObject({ displayType: "typing-replay", record: { n: snap.summary.bestRace } });
	});

	it("`open typing` navigates to /typing", () => {
		const c = ctx({ args: ["typing"], argStr: "typing" });
		findCommand("open")!.run(c);
		expect(c.navigate).toHaveBeenCalledWith("/typing");
	});

	it("help and README mention the new commands", () => {
		const help = findCommand("help")!.run(ctx()) as string;
		expect(help).toMatch(/typing\s/);
		expect(help).toMatch(/replay\s/);
		expect(String(resolvePath([], "README.md", initialFileSystem).node?.content)).toContain("replay");
	});
});
