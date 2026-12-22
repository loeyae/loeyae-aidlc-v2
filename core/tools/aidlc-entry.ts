import { posix } from "node:path";

export interface EntryRenderOptions {
  /** Host-specific front matter description (what the entry does and when to use it). */
  description?: string;
}

/** Apply root and host placeholders, keeping `{{execution}}` for the shared rules. */
export function applyEntryOptions(template: string, rootPrefix = "", options: EntryRenderOptions = {}): string {
  let entry = template;
  if (options.description) {
    const declared = /^description: .*$/m;
    if (!declared.test(entry)) throw new Error("Skill entry must declare a description");
    entry = entry.replace(declared, `description: ${JSON.stringify(options.description)}`);
  }
  return entry.replaceAll("{{root}}", rootPrefix);
}

/** Assemble build-time and native-install entries from the same rule source. */
export function renderSkillEntry(
  template: string,
  executionRules: string,
  rootPrefix = "",
  options: EntryRenderOptions = {},
): string {
  if (template.split("{{execution}}").length !== 2) {
    throw new Error("Skill entry must include the shared execution rules exactly once");
  }
  const execution = executionRules.trim().replace(/^# /gm, "## ")
    .replace(/\]\(([^)]+)\)/g, (link, target: string) =>
      /^(?:[a-z][a-z\d+.-]*:|#)/i.test(target)
        ? link
        : `](${posix.normalize(`${rootPrefix}knowledge/protocols/${target}`)})`);
  return applyEntryOptions(template, rootPrefix, options).replace("{{execution}}", execution);
}

/**
 * Claude reads only its own skill front matter fields. Expose `triggers` through `when_to_use`,
 * which Claude appends to the description it matches requests against.
 */
export function adaptClaudeSkill(text: string): string {
  const front = /^---\r?\n[\s\S]*?\r?\n---/.exec(text);
  const head = front ? front[0].replace(/^triggers:[ \t]*(.+?)[ \t]*$/m,
    (_line, phrases: string) => `when_to_use: ${JSON.stringify(`用户提到以下内容时使用：${phrases}`)}`) : "";
  return head + text.slice(head ? front![0].length : 0);
}
