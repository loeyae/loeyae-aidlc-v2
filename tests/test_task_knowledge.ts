import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { sha256FileDigest } from "../core/tools/aidlc-digest.js";
import { validateKnowledgePackage } from "../core/tools/aidlc-knowledge-contract.js";
import type {
	knowledgeCatalog,
	knowledgeLoad,
} from "../core/tools/aidlc-skill-knowledge.js";

const project = mkdtempSync(join(tmpdir(), "aidlc-skill-references-"));
const directory = ".agents/skills/domain/references/";
const contents = {
	base: "Required security boundaries",
	form: "Form validation",
	unrelated: "Deployment details",
};
const sections = Object.entries(contents).map(([id, body]) => ({
	id,
	path: id + ".md",
	description: id + " rules",
	required: id === "base",
	digest: sha256FileDigest(body),
}));
const topic = { capability_id: "knowledge.task", topic: "Task", sections };
const manifest = {
	schema: "aidlc.knowledge-package/v3",
	version: "1.0.0",
	topics: [topic],
};
const write = (name: string, value: unknown) => {
	const file = join(project, name);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(
		file,
		typeof value === "string" ? value : JSON.stringify(value),
	);
};
const git = (...args: string[]) =>
	execFileSync("git", ["-C", project, ...args], { encoding: "utf8" }).trim();
function commitManifest() {
	write(directory + "knowledge.json", manifest);
	git("add", ".agents");
	git(
		"-c",
		"user.name=Fixture",
		"-c",
		"user.email=fixture@example.invalid",
		"-c",
		"commit.gpgsign=false",
		"commit",
		"-qm",
		"skill references",
	);
	return git("rev-parse", "HEAD");
}
let revision: string;
function query(
	mode: "catalog" | "load",
	args: string[],
	capability = topic.capability_id,
) {
	const output = execFileSync(
		process.execPath,
		[
			resolve("bin/cli.js"),
			"references",
			mode,
			"domain",
			"--project",
			project,
			"--revision",
			revision,
			"--capability",
			capability,
			...args,
		],
		{ encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
	);
	return JSON.parse(output);
}
const catalog = (...args: string[]): ReturnType<typeof knowledgeCatalog> =>
	query("catalog", args);
const load = (...args: string[]): ReturnType<typeof knowledgeLoad> =>
	query("load", args);
try {
	git("init", "-q");
	for (const [id, body] of Object.entries(contents))
		write(directory + id + ".md", body);
	revision = commitManifest();
	const initial = catalog();
	assert.equal(initial.source_commit, revision);
	assert.equal(initial.sections.length, 3);
	assert(
		initial.sections.every((section) => !Object.hasOwn(section, "content")),
	);
	assert.deepEqual(
		load().sections.map((section) => section.id),
		["base"],
	);
	write(directory + "form.md", "uncommitted replacement");
	const selected = load("--section", "form");
	assert.deepEqual(
		selected.sections.map((section) => section.content),
		[contents.base, contents.form],
	);
	assert.equal(selected.permissions_granted, false);
	assert.equal(selected.gate_eligible, false);
	assert.throws(() => load("--section", "absent"), /Unknown/);
	assert.throws(() => load("--section", "form", "--section", "form"), /unique/);
	assert.throws(() => query("catalog", [], "missing"), /topic missing/);
	assert.equal(
		git("status", "--porcelain").trim(),
		"M " + directory + "form.md",
	);
	write(directory + "form.md", contents.form);
	for (const version of ["v1", "v2"]) {
		assert.throws(
			() =>
				validateKnowledgePackage(
					{ ...manifest, schema: "aidlc.knowledge-package/" + version },
					manifest.version,
				),
			/schema/,
		);
	}
	const requires = [{ dependency: "npm:vue", exact: "3.5.12" }];
	Object.assign(sections[0], { requires });
	revision = commitManifest();
	assert.equal(catalog().module_facts.root, null);
	assert.equal(catalog().sections[0].compatibility, "unknown");
	assert.throws(() => load(), /unresolved/);
	write(".aidlc/module-facts.json", {
		schema: "aidlc.module-facts/v1",
		modules: [{ id: "app", root: "." }],
	});
	write("package.json", { dependencies: { vue: "^3.0.0" } });
	const module = ["--module", "app"];
	const uncertain = catalog(...module);
	assert.deepEqual(uncertain.sections[0].requires, requires);
	assert.equal(uncertain.module_facts.dependencies[0].status, "unknown");
	for (const body of Object.values(contents))
		assert(!JSON.stringify(uncertain).includes(body));
	assert.throws(() => load(...module, "--section", "form"), /unresolved/);
	write("package-lock.json", {
		lockfileVersion: 3,
		packages: {
			"": { dependencies: { vue: "^3.0.0" } },
			"node_modules/vue": { version: "4.0.0" },
		},
	});
	const conflict = catalog(...module);
	assert.equal(conflict.sections[0].compatibility, "conflict");
	assert(
		conflict.module_facts.dependencies[0].sources.some(
			(source) => source.path === "package-lock.json",
		),
	);
	assert.throws(() => load(...module), /unresolved/);
	rmSync(join(project, "package-lock.json"));
	write("package.json", { dependencies: { vue: "2.7.16" } });
	assert.equal(catalog(...module).sections[0].compatibility, "mismatch");
	assert.deepEqual(
		load(...module, "--section", "form").sections.map((section) => section.id),
		["form"],
	);
	write("package.json", { dependencies: { vue: "3.5.12" } });
	assert.equal(load(...module).sections[0].content, contents.base);
	sections[1].digest = `sha256:${"0".repeat(64)}`;
	revision = commitManifest();
	assert.throws(() => load(...module, "--section", "form"), /integrity/);
	console.log(
		"PASS: pinned Skill references, selective loading, module applicability and content integrity",
	);
} finally {
	rmSync(project, { recursive: true, force: true });
}
