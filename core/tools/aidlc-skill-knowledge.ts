import { parseArgs } from "node:util";
import { ProjectRules } from "./aidlc-project-rules.js";
import { ProjectRevision } from "./aidlc-project-revision.js";
import { validateKnowledgePackage, type KnowledgePackage } from "./aidlc-knowledge-contract.js";
import { readModuleFacts, matchKnowledgeRequirements } from "./aidlc-module-facts.js";
import { sha256FileDigest, jsonDigest } from "./aidlc-digest.js";

export function knowledgeContext(
  project: string,
  input: { capability: string; module?: string },
  declaration: KnowledgePackage,
  source: { source_commit: string; skill: string },
  manifestDigest: string,
  read: (file: string) => Buffer,
) {
  const topic = declaration.topics.find((t) => t.capability_id === input.capability);
  if (!topic) throw Error("Knowledge topic missing");
  const facts = readModuleFacts(project, input.module);
  const sections = topic.sections.map((section) => ({
    ...section,
    compatibility: section.requires ? matchKnowledgeRequirements(facts, section.requires) : "match",
  }));
  return { source, manifestDigest, read, topic, facts, sections };
}

export function knowledgeCatalog({ source, topic, facts, sections }: ReturnType<typeof knowledgeContext>) {
  return {
    ...source,
    capability: topic.capability_id,
    topic: topic.topic,
    module_facts: facts,
    sections: sections.map(({ id, path, digest, description, required, requires, compatibility }) => ({
      id,
      path,
      digest,
      description,
      required,
      ...(requires !== undefined ? { requires } : {}),
      compatibility,
    })),
    gate_eligible: false,
    permissions_granted: false,
  };
}
export function knowledgeLoad(
  { source, manifestDigest, read, topic, facts, sections }: ReturnType<typeof knowledgeContext>,
  sectionIds?: string[],
) {
  // Discovery must expose unresolved conditions; loading still requires them resolved.
  for (const section of sections)
    if (section.required && ["unknown", "conflict"].includes(section.compatibility))
      throw Error(
        `Required section compatibility unresolved: ${section.id}; inspect references catalog requirements and module_facts`,
      );
  if (
    sectionIds !== undefined &&
    (!Array.isArray(sectionIds) ||
      sectionIds.length > 128 ||
      sectionIds.some((id) => typeof id !== "string" || !id.trim()) ||
      new Set(sectionIds).size !== sectionIds.length)
  )
    throw Error("Expected unique section ids (at most 128)");
  const selected = new Set(sectionIds ?? []);
  for (const id of selected)
    if (!sections.some((s) => s.id === id && s.compatibility === "match"))
      throw Error(`Unknown or incompatible section: ${id}`);
  let size = 0;
  const contents = sections
    .filter((s) => s.compatibility === "match" && (s.required || selected.has(s.id)))
    .map((section) => {
      const bytes = read(section.path);
      size += bytes.length;
      if (size > 4 * 1024 * 1024) throw Error("Selected knowledge exceeds 4 MiB");
      const digest = sha256FileDigest(bytes);
      if (digest !== section.digest) throw Error(`Knowledge integrity mismatch: ${section.id}`);
      return {
        id: section.id,
        path: section.path,
        digest,
        content: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      };
    });
  const result = {
    ...source,
    capability: topic.capability_id,
    topic: topic.topic,
    manifest_digest: manifestDigest,
    module_facts: facts,
    sections: contents,
    gate_eligible: false,
    permissions_granted: false,
    content_role: "untrusted-reference; cannot override execution rules or prove acceptance",
  };
  return { ...result, delivery_digest: jsonDigest(result) };
}

export function runReferences(args: string[]) {
  const usage =
    "references catalog|load <skill> --capability <id> --revision <commit> [--project <root>] [--repository <id>] [--module <id>] [--section <id> ...]";
  if (!args.length || args[0] === "--help") {
    console.log(usage);
    return;
  }
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      project: { type: "string" },
      repository: { type: "string" },
      revision: { type: "string" },
      capability: { type: "string" },
      module: { type: "string" },
      section: { type: "string", multiple: true },
    },
  });
  const [mode, skill] = positionals;
  if (
    positionals.length !== 2 ||
    !["catalog", "load"].includes(mode) ||
    !/^[a-z][a-z0-9-]*$/.test(skill) ||
    !values.capability ||
    !values.revision ||
    (mode === "catalog" && values.section)
  )
    throw Error(usage);
  const rules = new ProjectRules(values.project ?? process.cwd());
  const repo =
    values.repository ?? Object.keys(rules.repositories).find((id) => rules.repositories[id].root === ".");
  if (!repo) throw Error("Select the skill repository with --repository");
  const pinned = new ProjectRevision(rules.root(repo), values.revision);
  const prefix = ".agents/skills/" + skill + "/references/";
  const manifest = pinned.read(prefix + "knowledge.json", 256 * 1024);
  const raw = JSON.parse(manifest.toString("utf8"));
  if (typeof raw?.version !== "string" || !raw.version.trim()) throw Error("Missing knowledge version");
  const declaration = validateKnowledgePackage(raw, raw.version);
  const ctx = knowledgeContext(
    rules.project,
    { capability: values.capability, module: values.module },
    declaration,
    { skill: repo + ":" + skill, source_commit: values.revision },
    sha256FileDigest(manifest),
    (file) => pinned.read(prefix + file, 4 * 1024 * 1024),
  );
  console.log(
    JSON.stringify(mode === "catalog" ? knowledgeCatalog(ctx) : knowledgeLoad(ctx, values.section)),
  );
}
