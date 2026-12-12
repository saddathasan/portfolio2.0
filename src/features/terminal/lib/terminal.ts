import { aboutInfo } from "@/data/about";
import { contactInfo } from "@/data/contact";
import { experiences } from "@/data/experience";
import { skills } from "@/data/skills";
import { projectsJson, projectsMarkdown } from "./projects-doc";
import { typingMarkdown } from "./typing-doc";
import { buildBlogDirectory } from "@/features/blog/lib/terminal-fs";
import type { BlogListingPayload } from "@/features/blog/lib/terminal-fs";

// --- Types ---

export type FileType = "file" | "directory";

export interface FileSystemNode {
	name: string;
	type: FileType;
	content?: string | object;
	children?: Record<string, FileSystemNode>;
	/** Present on blog directories: the TUI table `ls` renders instead of names. */
	listing?: BlogListingPayload;
}

export interface TerminalState {
	history: CommandHistory[];
	currentPath: string[];
	fileSystem: FileSystemNode;
}

export interface CommandHistory {
	command: string;
	output: React.ReactNode | string;
	path: string;
	timestamp: number;
}

// --- Virtual File System Construction ---

export const initialFileSystem: FileSystemNode = {
	name: "root",
	type: "directory",
	children: {
		"about.md": {
			name: "about.md",
			type: "file",
			content: {
				...aboutInfo,
				displayType: "about",
			},
		},
		"projects.md": {
			name: "projects.md",
			type: "file",
			content: { displayType: "markdown", text: projectsMarkdown() },
		},
		"typing.md": {
			name: "typing.md",
			type: "file",
			content: { displayType: "markdown", text: typingMarkdown() },
		},
		"projects.json": {
			name: "projects.json",
			type: "file",
			content: projectsJson,
		},
		"skills.json": {
			name: "skills.json",
			type: "file",
			content: skills,
		},
		"experience.json": {
			name: "experience.json",
			type: "file",
			content: experiences,
		},
		"contact.txt": {
			name: "contact.txt",
			type: "file",
			content: contactInfo,
		},
		blog: buildBlogDirectory(),
		"README.md": {
			name: "README.md",
			type: "file",
			content: `
# Welcome to Saddat's Terminal Portfolio

Type 'help' to see available commands.
Type 'ls' to list files.
Type 'cat [filename]' to view content.
Type 'cd [directory]' to navigate.
Type 'cat projects.md' to see the projects I have worked on.
Type 'cat typing.md' for my typing numbers, or 'replay' to watch my best race.
			`.trim(),
		},
	},
};

// --- Logic Helpers ---

export const resolvePath = (
	currentPath: string[],
	targetPath: string,
	fileSystem: FileSystemNode
): { node: FileSystemNode | null; newPath: string[] } => {
	if (targetPath === "/") {
		return { node: fileSystem, newPath: [] };
	}

	const parts = targetPath.split("/").filter(Boolean);
	const tempPath = targetPath.startsWith("/") ? [] : [...currentPath];
	
	// Handle '..' and '.'
	const finalParts: string[] = [];
	for (const part of tempPath) finalParts.push(part);
	
	for (const part of parts) {
		if (part === ".") continue;
		if (part === "..") {
			finalParts.pop();
		} else {
			finalParts.push(part);
		}
	}

	// Traverse
	let currentNode = fileSystem;
	for (const part of finalParts) {
		if (currentNode.type !== "directory" || !currentNode.children?.[part]) {
			return { node: null, newPath: currentPath };
		}
		currentNode = currentNode.children[part];
	}

	return { node: currentNode, newPath: finalParts };
};

// Blog posts live nested under /blog/<category>/<slug>.md, but the `blog`
// listing presents them as one flat table — so `cat <slug>` and post-name
// autocomplete need to look across all categories, not just the cwd.

/** Find a post node by bare slug (`.md` optional) anywhere under /blog. */
export const findBlogPostNode = (
	fileSystem: FileSystemNode,
	slug: string
): FileSystemNode | null => {
	const name = `${slug.replace(/\.md$/, "")}.md`;
	const categories = fileSystem.children?.blog?.children;
	if (!categories) return null;
	for (const category of Object.values(categories)) {
		const hit = category.children?.[name];
		if (hit) return hit;
	}
	return null;
};

/** All post filenames (`<slug>.md`) across every blog category. */
export const blogPostFileNames = (fileSystem: FileSystemNode): string[] => {
	const categories = fileSystem.children?.blog?.children;
	if (!categories) return [];
	return Object.values(categories).flatMap((c) => Object.keys(c.children ?? {}));
};

export const getDirectoryContents = (
	currentPath: string[],
	fileSystem: FileSystemNode
): FileSystemNode[] => {
	let node = fileSystem;
	for (const part of currentPath) {
		if (node.children?.[part]) {
			node = node.children[part];
		}
	}
	return node.children ? Object.values(node.children) : [];
};
