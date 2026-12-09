import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "yaml";

function writeGenerated(file: string, content: string) {
  if (!existsSync(file) || readFileSync(file, "utf8") !== content) writeFileSync(file, content);
}

/** Generated from method front matter: descriptions have one maintenance location. */
export function generateMethods(root: string) {
  const skills = resolve(root, "core/skills");
  const methods = readdirSync(skills).sort().map(id => {
    const text = readFileSync(resolve(skills, id, "SKILL.md"), "utf8");
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
    if (!front) throw Error(`Missing method front matter: ${id}`);
    const data = parse(front[1]);
    if (data.name !== id || typeof data.description !== "string" || !data.description.trim()) throw Error(`Invalid method identity: ${id}`);
    return { id, description: data.description, path: `skills/${id}/SKILL.md` };
  });
  writeGenerated(resolve(root, "core/knowledge/methods.json"), JSON.stringify(methods, null, 2) + "\n");
  writeGenerated(resolve(root, "core/knowledge/methods.md"), "# 方法目录\n\n由技能元信息生成；只选择当前问题需要的方法，不按顺序执行或批量加载。质量、权限和完成边界沿用本会话已加载的共用规则。独立调用时，按所选方法入口补读必需规则。\n\n"
    + methods.map(m => `- [${m.id}](../${m.path})：${m.description}`).join("\n") + "\n");
}
