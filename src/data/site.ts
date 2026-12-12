/* ═══════════════════════════════════════════════════════════════════════════
   site.ts — THE single source of truth for all profile content.

   Edit this one file and the whole portfolio (terminal + GUI) updates. The
   legacy per-domain files (about.ts, experience.ts, projects.ts, skills.ts,
   certificates.ts, contact.ts, home.ts) are now thin SELECTORS that re-shape
   this data for older consumers — don't edit those; edit here.

   Dates are stored as "YYYY-MM" strings (or "" if unknown, or null = Present).
   `formatPeriod()` renders them as e.g. "Feb 2025 – Present".
   ═══════════════════════════════════════════════════════════════════════════ */

// ── Types ────────────────────────────────────────────────────────────────────

export interface Profile {
	name: string;
	title: string;
	location: string;
	email: string;
	/** Stored for the résumé/records; intentionally NOT rendered publicly. */
	phone?: string;
	experienceYears: string;
	/** One-paragraph professional summary. */
	summary: string;
	/** Longer-form bio paragraphs for the About section. */
	bio: string[];
	/** Short "what I do" bullets. */
	focus: string[];
	resumeUrl: string;
	available: boolean;
	availabilityNote: string;
}

export interface SocialLink {
	label: string;
	href: string;
	/** Show in the GUI contact row. */
	inContact?: boolean;
}

/** A single role/title within a company — multiple = promotion history. */
export interface Role {
	title: string;
	/** "YYYY-MM" or "" if not yet filled in. */
	start: string;
	/** "YYYY-MM", or null for the current (present) role. */
	end: string | null;
	type?: string;
	highlights?: string[];
	technologies?: string[];
}

export interface Company {
	id: string;
	company: string;
	/** Previous name, e.g. "Wunderman Thompson Studios". */
	formerName?: string;
	location?: string;
	url?: string;
	/** Free-form note, e.g. "Projects: Dell & Microsoft". */
	note?: string;
	/** Ordered oldest → newest. The last entry is the current/most senior role. */
	roles: Role[];
}

/** Who the project was for; shown as its type in the terminal's projects.md. */
export type ProjectKind = "work" | "client" | "personal";

export interface ProjectEntry {
	id: number;
	kind: ProjectKind;
	/** "YYYY-MM" the project started; orders projects.md. */
	date: string;
	title: string;
	/** Short label for the compact "Selected work" list. */
	tagline: string;
	description: string;
	period?: string;
	technologies: string[];
	liveUrl?: string | null;
	sourceUrl?: string | null;
	impact: string;
	/** Appears in the GUI "Selected work" when true. */
	featured: boolean;
	/** Lower = earlier in the featured list. */
	order: number;
}

export interface SkillItem {
	name: string;
	level?: string;
	years?: number;
}

export interface SkillGroup {
	id: string;
	title: string;
	description: string;
	skills: SkillItem[];
}

export interface EducationEntry {
	degree: string;
	institution: string;
	/** "YYYY"–"YYYY" or "" — currently not rendered in the GUI. */
	period: string;
	description: string;
	url: string;
}

export interface CertificateEntry {
	name: string;
	issuer: string;
	issuingDate: string;
	credentialId?: string;
	credentialUrl?: string;
}

export interface SiteData {
	profile: Profile;
	social: SocialLink[];
	experience: Company[];
	projects: ProjectEntry[];
	skills: SkillGroup[];
	education: EducationEntry[];
	certificates: CertificateEntry[];
}

// ── Data ─────────────────────────────────────────────────────────────────────

export const siteData: SiteData = {
	profile: {
		name: "Saddat Hasan",
		title: "Senior Engineer",
		location: "Dhaka, Bangladesh",
		email: "saddathasan94@gmail.com",
		phone: "+8801737898249",
		experienceYears: "7+ Years",
		summary:
			"Senior Engineer and systems thinker with 7+ years of experience in software development and system design for scalable, distributed systems. Designs the platforms other teams build on: service boundaries, API contracts, event-driven integration, security and observability. Works with stakeholders, provides technical leadership through design reviews, code review and mentoring, and ships code across the full stack and AI products on Azure and AWS.",
		bio: [
			"I'm a senior engineer and systems thinker with 7+ years in software development and system design. I design the platforms other teams build on: service boundaries, API contracts, event-driven integration, security and observability.",
			"At InfinitiBit GmbH I lead the architecture of a cloud-native, multi-tenant platform of 8 services and 2 portals. Seven product apps run on its shared services for auth, notifications, audit, subscriptions and billing, storage and observability. I built the notification platform and the observability stack from scratch, built the subscription and billing service, and wrote most of the platform's architecture decision records.",
			"Other teams depend on the platform decisions I make, so a large part of my work is with people. I work directly with stakeholders, turn requirements from non-technical people into production solutions, run cross-team design reviews and technical sessions, mentor junior engineers and oversee the platform team.",
			"I still ship code across the full stack, from React design systems to FastAPI services, and build AI products with LangGraph agents, RAG and LLM evaluation on Azure OpenAI. Before InfinitiBit I built a recruiting platform at Talvette, internal tools for Microsoft and Dell at WPP Production, and React component libraries at Upb8.",
		],
		focus: [
			"System design and software architecture for scalable, distributed systems",
			"Multi-tenant SaaS platforms: tenancy, auth, RBAC, billing and usage metering",
			"Event-driven services with RabbitMQ, Temporal and the transactional outbox pattern",
			"Observability and security: OpenTelemetry, Grafana, Entra ID SSO, OAuth 2.0",
			"Full-stack delivery with React, TypeScript, FastAPI, Node.js and PostgreSQL",
			"AI products: LangGraph agents, RAG, vector search and LLM evaluation",
			"Technical leadership: architecture decision records, design reviews, mentoring",
		],
		resumeUrl: "/saddat_hasan_resume_se.pdf",
		available: true,
		availabilityNote: "Available for select work",
	},

	social: [
		{ label: "GitHub", href: "https://github.com/saddathasan", inContact: true },
		{
			label: "LinkedIn",
			href: "https://linkedin.com/in/saddathasan",
			inContact: true,
		},
		{ label: "X", href: "https://x.com/ekjongoru", inContact: true },
	],

	experience: [
		{
			id: "infinitibit",
			company: "InfinitiBit GmbH",
			location: "Remote · Dhaka",
			url: "https://www.infinitibit.com/",
			// Promotion history, oldest → newest; every role renders its own highlights.
			roles: [
				{
					title: "Software Engineer II",
					start: "2025-02",
					end: "2025-12",
					type: "Full-time",
					highlights: [
						"Built the React and TypeScript frontend of an energy-system planning suite for a global energy technology company, with wind, solar, gas and battery scenarios and optimization reports on PyPSA models.",
					],
					technologies: ["React", "TypeScript", "PyPSA"],
				},
				{
					title: "Full-Stack Engineer",
					start: "2026-01",
					end: "2026-07",
					type: "Full-time",
					highlights: [
						"Built tenant and provider portals on FastAPI with Entra ID SSO, OAuth service authentication and policy authorization.",
						"Created the company's accessible React design system on TanStack Start and shadcn/ui, shared by all product teams.",
						"Built the multi-tenancy core of the GraphBit requirements platform: tenant provisioning, a schema per tenant with two-track Alembic migrations, and a fail-closed tenant-scoped data layer with RS256/JWKS token checks.",
						"Scaffolded the GraphBit React app and its auth shell: Entra ID sign-in, typed API clients generated from OpenAPI with Orval, and single-flight token refresh.",
						"Set up the production deployment of the VAT compliance validation platform: multi-stage Docker images, an nginx reverse proxy, loopback-only Compose services and a health-gated deploy workflow.",
						"Deployed OCR document intelligence, customs classification and a RAG assistant with Docker and GitHub Actions to AWS EC2 and on-premise servers.",
						"Delivered the Tax Intelligence and GraphBit cloud platform frontends with Microsoft sign-in and usage-based billing.",
					],
					technologies: ["FastAPI", "React", "TanStack", "shadcn/ui", "PostgreSQL", "Alembic", "Entra ID", "Orval", "Docker", "Nginx", "GitHub Actions", "AWS"],
				},
				{
					title: "Senior Engineer",
					start: "2026-08",
					end: null,
					type: "Full-time",
					highlights: [
						"Lead the architecture of a cloud-native platform of 8 services and 2 portals serving 7 product apps: service boundaries, versioned API contracts, non-functional requirements and trade-offs in architecture decision records.",
						"Work directly with stakeholders and turn requirements from non-technical people into solution architecture and production features.",
						"Set technical direction through cross-team design reviews and technical sessions that keep every team current on platform design; mentor junior engineers and oversee the platform team.",
						"Built an event-driven notification platform from scratch on RabbitMQ and Temporal for email and in-app delivery, with a transactional outbox, retries and dead-letter handling.",
						"Load-tested a 10,000-recipient fan-out; every held message arrived within about 10 seconds of broker recovery.",
						"Built the observability stack from scratch on OpenTelemetry, Grafana, Loki and Tempo: a shared telemetry package with trace-correlated logs and request IDs that traces all 8 services and both portals, and Grafana organisations per team with Entra ID sign-in.",
						"Built the subscription and billing service from scratch: usage-based credits, seat licensing, a balance ledger with reconciliation, scheduled renewals and licence alerts, and PDF statements.",
						"Built the event messaging SDK that product apps use to join the platform: RabbitMQ app queues with dead-letter policies, a retry listener, and Temporal namespaces for background jobs.",
						"Rewrote the ledger invariant checks as aggregate SQL (286 ms over 309,514 ledger rows instead of 276,260 database round trips) and cut the estate overview response from 17 MB to a few KB, both measured on test data.",
						"Hardened platform security: a client-credentials grant for service-to-service tokens, a security-headers middleware with HSTS, tenant-admin guards, and lock-out guards on suspend, cancel, seat and role changes.",
						"Co-designed the release pipeline: release-please versioning, and on every version tag 9 service images built once in GitHub Actions and promoted by digest through GHCR.",
						"Wrote 43 of the platform's 53 architecture decision records and maintain versioned API contracts for the tenant, provider and auth APIs.",
						"Develop AI pipelines for VAT validation with LangGraph agents on Azure OpenAI that check transactions against a knowledge graph of EU, German and UK VAT law.",
					],
					technologies: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "Redis", "RabbitMQ", "Temporal", "OpenTelemetry", "Grafana", "Loki", "Tempo", "React", "TypeScript", "TanStack", "LangGraph", "Azure OpenAI", "Azure", "Docker", "GitHub Actions"],
				},
			],
		},
		{
			id: "talvette",
			company: "Talvette Limited",
			location: "Remote · Dhaka",
			roles: [
				{
					title: "Software Engineer",
					start: "2023-06",
					end: "2025-01",
					type: "Full-time",
					highlights: [
						"Built a full-stack recruiting platform with Next.js, NestJS and PostgreSQL that increased user engagement by 75%.",
						"Designed RESTful APIs, optimized SQL queries and configured Redis caching, cutting average page load time by 40%.",
						"Led Agile sprint planning, backlog refinement and retrospectives for the engineering team.",
					],
					technologies: [
						"Next.js",
						"NestJS",
						"PostgreSQL",
						"REST APIs",
						"Redis",
						"SQL",
					],
				},
			],
		},
		{
			id: "drk-cbd",
			company: "DRK-CBD",
			location: "Remote · Dhaka",
			url: "https://drk-cbd.co.uk",
			note: "UK-based e-commerce company",
			roles: [
				{
					title: "Software Engineer",
					start: "2023-04",
					end: "2023-10",
					type: "Freelance",
					highlights: [
						"Migrated the e-commerce platform from Shopify to a custom MERN stack (MongoDB, Express, React, Node.js), improving scalability, performance and customization flexibility.",
						"Led sprint planning and backlog prioritization in an Agile setup, raising delivery efficiency by 25%.",
					],
					technologies: ["MongoDB", "Express", "React", "Node.js"],
				},
			],
		},
		{
			id: "wpp",
			company: "WPP Production",
			formerName: "Wunderman Thompson Studios",
			location: "Dhaka",
			note: "Projects: Dell & Microsoft",
			roles: [
				{
					title: "Web Developer",
					start: "2022-01",
					end: "2023-03",
					type: "Contract",
					highlights: [
						"Built Microsoft's internal data curator plugin for event management, cutting event page setup time by 60%.",
						"Automated Dell's marketing email creation pipeline using Node.js templating, reducing campaign setup time by 35%.",
						"Automated QA and verification workflows, reducing scheduling overhead by 65% and improving release reliability.",
					],
					technologies: ["Node.js", "JavaScript", "SQL", "Azure"],
				},
			],
		},
		{
			id: "upb8",
			company: "Upb8",
			location: "Dhaka",
			roles: [
				{
					title: "Software Engineer",
					start: "2019-12",
					end: "2021-12",
					type: "Full-time",
					highlights: [
						"Developed and maintained a library of reusable React UI components, managing state with Redux to improve modularity and reusability.",
						"Translated Figma wireframes into responsive SPAs using Next.js and Tailwind CSS, following accessibility and performance best practices.",
					],
					technologies: ["React", "Redux", "Next.js", "Tailwind CSS"],
				},
			],
		},
	],

	projects: [
		{
			id: 7,
			kind: "work",
			date: "2026-07",
			title: "Cloud-Native Platform (InfinitiBit)",
			tagline: "Multi-tenant platform that 7 product apps build on",
			description:
				"InfinitiBit's multi-tenant SaaS platform: a provider portal for InfinitiBit admins and a tenant portal for customer organisations, on shared services for auth, audit, notifications, subscriptions and billing, storage and observability. I lead its architecture and built the notification platform, the observability stack and the subscription and billing service.",
			period: "Jul 2026 – Present",
			technologies: ["Python", "FastAPI", "PostgreSQL", "RabbitMQ", "Temporal", "OpenTelemetry", "Grafana", "React", "TanStack", "Entra ID"],
			liveUrl: null,
			sourceUrl: null,
			impact: "8 services, 2 portals, 7 product apps",
			featured: true,
			order: 0,
		},
		{
			id: 8,
			kind: "work",
			date: "2026-08",
			title: "Contribution Tracker (InfinitiBit)",
			tagline: "Engineering analytics across the GitHub org",
			description:
				"Internal tool that reads every repository in InfinitiBit's GitHub organisation and builds a contribution record per engineer: 26 metrics per period for the org, each person and each repo. Runs as a GitHub App with incremental syncs every 30 minutes and caching per sync, covering 157 repositories and 24 engineers.",
			period: "2026",
			technologies: ["Python", "FastAPI", "SQLite", "GitHub GraphQL", "React", "TanStack Table", "Docker"],
			liveUrl: null,
			sourceUrl: null,
			impact: "157 repos, 24 engineers",
			featured: true,
			order: 1,
		},
		{
			id: 9,
			kind: "work",
			date: "2026-09",
			title: "InfinitiBit Website 2026",
			tagline: "Bilingual company website",
			description:
				"InfinitiBit's company website in English and German, built from Figma with a Playwright pixel gate that fails any section more than 1.2% off the design. Ships as a hardened Docker image or a static export to S3 and CloudFront. Lighthouse desktop: Performance 99, Accessibility 96, SEO 100.",
			period: "2026",
			technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Playwright", "Docker", "AWS S3", "CloudFront"],
			liveUrl: "https://www.infinitibit.com",
			sourceUrl: null,
			impact: "Lighthouse 99 performance",
			featured: true,
			order: 2,
		},
		{
			id: 1,
			kind: "client",
			date: "2024-11",
			title: "Ria Medic Shop — POS & ERP",
			tagline: "POS & ERP for medical retail",
			description:
				"Designed and built a full-stack POS and ERP system from scratch for a medical retail business: UI/UX, React frontend and PostgreSQL schema design, with role-based access control, inventory management and real-time reporting dashboards.",
			period: "Nov 2024 – Present",
			technologies: ["React", "TypeScript", "PostgreSQL", "RBAC", "Node.js"],
			liveUrl: "https://riamedicshop.com",
			sourceUrl: null,
			impact: "POS, ERP, RBAC & real-time reporting dashboards",
			featured: true,
			order: 3,
		},
		{
			id: 10,
			kind: "personal",
			date: "2026-07",
			title: "Shahina's Kitchen",
			tagline: "Order management PWA for a catering kitchen",
			description:
				"Customers book lunches, the kitchen tracks deliveries and billing runs every month. React and TanStack on Supabase Postgres with row-level security on every table, pg_cron billing jobs, client-side PDF bills, and CI that runs unit tests, Playwright and 802 pgTAP database assertions, plus weekly database backups.",
			period: "2026",
			technologies: ["React", "TanStack", "Supabase", "PostgreSQL", "pg_cron", "Playwright", "Cloudflare"],
			liveUrl: "https://kitchen.saddathasan.dev",
			sourceUrl: null,
			impact: "RLS on every table",
			featured: true,
			order: 4,
		},
		{
			id: 11,
			kind: "personal",
			date: "2026-06",
			title: "Book Slice",
			tagline: "Split book PDFs into printable booklets",
			description:
				"Free web app that splits a large book PDF into printable booklets, each with the shared cover, contents and index. Runs fully in the browser, with a live usage counter on a Cloudflare Durable Object, a hashed Content Security Policy and per-IP rate limiting.",
			period: "2026",
			technologies: ["Astro", "React", "TypeScript", "pdf-lib", "Cloudflare Workers", "Durable Objects"],
			liveUrl: "https://book-slice.com",
			sourceUrl: null,
			impact: "Runs fully in the browser",
			featured: true,
			order: 5,
		},
		{
			id: 12,
			kind: "personal",
			date: "2026-10",
			title: "Wisp",
			tagline: "Featherweight macOS menu-bar monitor",
			description:
				"Native macOS menu-bar monitor for CPU, GPU, memory and network, written in Rust on AppKit. In measured 10-minute runs it uses 22–59× less CPU and about 9× less memory than Stats showing the same values. Open source under MIT.",
			period: "2026",
			technologies: ["Rust", "AppKit", "macOS"],
			liveUrl: null,
			sourceUrl: "https://github.com/saddathasan/wisp",
			impact: "22–59× less CPU than Stats",
			featured: true,
			order: 6,
		},
		{
			id: 2,
			kind: "work",
			date: "2023-06",
			title: "Talvette Platform",
			tagline: "Recruiting platform",
			description:
				"Full-stack recruiting platform with JWT authentication, RESTful APIs, optimized SQL queries and Redis caching. Increased user engagement by 75% and cut average page load time by 40%.",
			technologies: ["Next.js", "NestJS", "PostgreSQL", "Redis", "JWT", "REST API"],
			liveUrl: "https://talvette.com",
			sourceUrl: null,
			impact: "+75% user engagement",
			featured: true,
			order: 7,
		},
		{
			id: 3,
			kind: "client",
			date: "2023-04",
			title: "DRK-CBD Site Revamp",
			tagline: "Shopify → MERN migration",
			description:
				"Migrated a UK e-commerce site from Shopify to a custom MERN stack for better scalability, performance and flexibility, and ran sprint planning that raised delivery efficiency by 25%.",
			technologies: ["MongoDB", "Express", "React", "Node.js"],
			liveUrl: "https://drk-cbd.co.uk",
			sourceUrl: null,
			impact: "Improved scalability & efficiency",
			featured: true,
			order: 8,
		},
		{
			id: 5,
			kind: "work",
			date: "2022-03",
			title: "Microsoft Event Page Toolkit",
			tagline: "Event management toolkit",
			description:
				"Internal data curator plugin and email verification system for Microsoft's event pages. Cut event page setup time by 60% and scheduling time by 65%.",
			technologies: ["Azure", "SQL", "JavaScript", "Email Automation"],
			liveUrl: null,
			sourceUrl: null,
			impact: "-60% setup time",
			featured: true,
			order: 9,
		},
		{
			id: 4,
			kind: "work",
			date: "2022-01",
			title: "Dell Email Automation",
			tagline: "Marketing email automation",
			description:
				"Automated Dell's marketing email pipeline with Node.js templating and timezone-aware delivery, cutting email creation time by 35%.",
			technologies: ["Node.js", "Bash", "SQL", "Cron Jobs"],
			liveUrl: null,
			sourceUrl: null,
			impact: "-35% email creation time",
			featured: true,
			order: 10,
		},
		{
			id: 6,
			kind: "personal",
			date: "2025-06",
			title: "Portfolio (this site)",
			tagline: "Terminal + GUI portfolio",
			description:
				"Dual-mode portfolio: a terminal-first experience with a GUI for everyone else, an MDX blog, and a GitHub profile view behind a server-side token proxy. Route-level code splitting keeps the first load near 150 KB gzipped.",
			technologies: ["React", "TanStack Router", "TypeScript", "Tailwind CSS", "MDX", "Cloudflare Pages"],
			liveUrl: "https://saddathasan.dev",
			sourceUrl: "https://github.com/saddathasan/portfolio2.0",
			impact: "Terminal + GUI, single data source",
			featured: true,
			order: 11,
		},
	],

	skills: [
		{
			id: "architecture",
			title: "Software Architecture",
			description: "System design",
			skills: [
				{ name: "System Design" },
				{ name: "Microservices" },
				{ name: "Event-Driven Architecture" },
				{ name: "Domain-Driven Design" },
				{ name: "Clean Architecture" },
				{ name: "Multi-Tenancy" },
				{ name: "API Design" },
				{ name: "Versioned API Contracts" },
				{ name: "Transactional Outbox" },
				{ name: "Data Models" },
				{ name: "Scalability" },
				{ name: "High Availability" },
				{ name: "Fault Tolerance" },
				{ name: "Message Queues" },
				{ name: "Performance Optimization" },
				{ name: "Architecture Decision Records" },
			],
		},
		{
			id: "languages",
			title: "Languages",
			description: "Languages",
			skills: [
				{ name: "Python" },
				{ name: "TypeScript" },
				{ name: "JavaScript" },
				{ name: "SQL" },
				{ name: "Rust" },
				{ name: "Bash" },
			],
		},
		{
			id: "backend",
			title: "Backend",
			description: "Server-side & data",
			skills: [
				{ name: "FastAPI" },
				{ name: "Pydantic" },
				{ name: "SQLAlchemy" },
				{ name: "Alembic" },
				{ name: "Node.js" },
				{ name: "NestJS" },
				{ name: "Express" },
				{ name: "REST APIs" },
				{ name: "GraphQL" },
				{ name: "PostgreSQL" },
				{ name: "pgvector" },
				{ name: "Redis" },
				{ name: "RabbitMQ" },
				{ name: "Temporal" },
				{ name: "Supabase" },
				{ name: "SQLite" },
				{ name: "MongoDB" },
			],
		},
		{
			id: "frontend",
			title: "Frontend",
			description: "UI engineering",
			skills: [
				{ name: "React" },
				{ name: "Next.js" },
				{ name: "TanStack (Router, Query, Form, Table, Start)" },
				{ name: "Vite" },
				{ name: "Astro" },
				{ name: "Tailwind CSS" },
				{ name: "shadcn/ui" },
				{ name: "Radix UI" },
				{ name: "Zod" },
				{ name: "Orval" },
				{ name: "MDX" },
				{ name: "i18n" },
				{ name: "PWA" },
				{ name: "Accessible Design Systems" },
			],
		},
		{
			id: "cloud",
			title: "Cloud & Delivery",
			description: "Infra & delivery",
			skills: [
				{ name: "Azure" },
				{ name: "AWS (EC2, S3, CloudFront)" },
				{ name: "Cloudflare (Pages, Workers, Durable Objects)" },
				{ name: "Docker" },
				{ name: "Docker Compose" },
				{ name: "Nginx" },
				{ name: "GitHub Actions" },
				{ name: "GHCR" },
				{ name: "release-please" },
				{ name: "CI/CD" },
				{ name: "Linux" },
			],
		},
		{
			id: "security",
			title: "Security & Monitoring",
			description: "Identity & observability",
			skills: [
				{ name: "Entra ID" },
				{ name: "OAuth 2.0" },
				{ name: "SSO" },
				{ name: "JWT / JWKS" },
				{ name: "RBAC" },
				{ name: "Policy Authorization (Rego)" },
				{ name: "Row-Level Security" },
				{ name: "Argon2" },
				{ name: "Content Security Policy" },
				{ name: "Rate Limiting" },
				{ name: "OpenTelemetry" },
				{ name: "Grafana" },
				{ name: "Loki" },
				{ name: "Tempo" },
			],
		},
		{
			id: "ai",
			title: "Generative AI",
			description: "LLM product development",
			skills: [
				{ name: "LLMs" },
				{ name: "AI Agents" },
				{ name: "LangGraph" },
				{ name: "Azure OpenAI" },
				{ name: "RAG" },
				{ name: "Vector Search" },
				{ name: "Hybrid Search" },
				{ name: "Embeddings" },
				{ name: "Qdrant" },
				{ name: "MCP" },
				{ name: "LLM Evaluation" },
			],
		},
		{
			id: "testing",
			title: "Testing",
			description: "Quality",
			skills: [
				{ name: "Pytest" },
				{ name: "Vitest" },
				{ name: "Testing Library" },
				{ name: "Playwright" },
				{ name: "pgTAP" },
				{ name: "Visual Regression" },
				{ name: "Accessibility Testing (axe)" },
				{ name: "Lighthouse" },
				{ name: "Load Testing" },
			],
		},
		{
			id: "tools",
			title: "Tools & Methods",
			description: "Workflow",
			skills: [
				{ name: "Git" },
				{ name: "Agile" },
				{ name: "Scrum" },
				{ name: "Jira" },
				{ name: "Code Review" },
				{ name: "Design Reviews" },
				{ name: "Mentoring" },
				{ name: "Stakeholder Management" },
				{ name: "Figma" },
				{ name: "Claude Code" },
				{ name: "Cursor" },
			],
		},
	],

	education: [
		{
			degree: "B.S. in Computer Science",
			institution: "BRAC University, Dhaka, Bangladesh",
			period: "2016-2020",
			description:
				"B.Sc. in Computer Science with a foundation in software engineering and programming.",
			url: "https://bracu.ac.bd",
		},
	],

	certificates: [
		{
			name: "SQL Essential Training",
			issuer: "LinkedIn",
			issuingDate: "Jul 2023",
			credentialUrl:
				"https://www.linkedin.com/learning/certificates/8377eb4f8875cf9f3e6d851b7174c7ac26bfebe586cb2dcbeeff9fae5e00ed47",
		},
		{
			name: "Prepare Data for Exploration",
			issuer: "Google · Coursera",
			issuingDate: "Jan 2023",
			credentialId: "VPQZZJDQL4LL",
			credentialUrl:
				"https://www.coursera.org/account/accomplishments/certificate/VPQZZJDQL4LL",
		},
		{
			name: "Ask Questions to Make Data-Driven Decisions",
			issuer: "Google · Coursera",
			issuingDate: "Dec 2022",
			credentialId: "JRY6N2CKEMDK",
			credentialUrl:
				"https://www.coursera.org/account/accomplishments/certificate/JRY6N2CKEMDK",
		},
		{
			name: "CSS Essential Training",
			issuer: "LinkedIn",
			issuingDate: "Nov 2022",
			credentialUrl:
				"https://www.linkedin.com/learning/certificates/2c7c2e2f90af707bb966f300d7199417ed6ad10a33c0c41514cd6e6e2df4297a",
		},
		{
			name: "HTML Essential Training",
			issuer: "LinkedIn",
			issuingDate: "Sep 2022",
			credentialUrl:
				"https://www.linkedin.com/learning/certificates/6f7123f3ebf7532e72a0111e36449bedca30be98e1a78e4ef6d7996323b406d8",
		},
		{
			name: "Foundations: Data, Data, Everywhere",
			issuer: "Google · Coursera",
			issuingDate: "Sep 2021",
			credentialId: "GPRSKXSSHBVL",
			credentialUrl:
				"https://www.coursera.org/account/accomplishments/certificate/GPRSKXSSHBVL",
		},
	],
};

// ── Helpers ──────────────────────────────────────────────────────────────────

const MONTHS = [
	"Jan", "Feb", "Mar", "Apr", "May", "Jun",
	"Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2025-02" → "Feb 2025". "" → "". */
function monthYear(value: string): string {
	if (!value) return "";
	const [y, m] = value.split("-");
	const month = MONTHS[Number(m) - 1];
	return month ? `${month} ${y}` : y ?? "";
}

/**
 * Render a date range. end === null → "Present". Empty start → "" (unknown,
 * so nothing renders for a role without dates).
 */
export function formatPeriod(start: string, end: string | null): string {
	if (!start) return "";
	const tail = end === null ? "Present" : monthYear(end);
	return tail ? `${monthYear(start)} – ${tail}` : monthYear(start);
}

/** The span across all of a company's roles, e.g. "Feb 2025 – Present". */
export function companyPeriod(company: Company): string {
	const starts = company.roles.map((r) => r.start).filter(Boolean).sort();
	const hasPresent = company.roles.some((r) => r.end === null);
	const earliest = starts[0] ?? "";
	if (hasPresent) return formatPeriod(earliest, null);
	const ends = company.roles
		.map((r) => r.end)
		.filter((e): e is string => Boolean(e))
		.sort();
	const latestEnd = ends[ends.length - 1] ?? null;
	return formatPeriod(earliest, latestEnd);
}

/** Current (present) role across all companies, if any. */
export function currentRole(): { company: Company; role: Role } | null {
	for (const company of siteData.experience) {
		const role = company.roles.find((r) => r.end === null);
		if (role) return { company, role };
	}
	return null;
}

// Convenience named exports for the elegant GUI (the canonical, rich shapes).
export const profile = siteData.profile;
export const social = siteData.social;
export const experience = siteData.experience;
export const projects = siteData.projects;
export const skillGroups = siteData.skills;
export const education = siteData.education;
export const certificates = siteData.certificates;
