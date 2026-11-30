/** Uses the original renderer bytes and platform declaration from the supplied production checkout. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import JSZip from "jszip";
import { importDocumentTools } from "../scripts/migrate-document-tools.js";
import { validateDocxAgainst } from "../core/tools/docx/beautify.js";

const [checkout, revision] = process.argv.slice(2);
if (!checkout || !revision) throw Error("Supply the actual renderer checkout and its trusted commit");
const root = realpathSync(mkdtempSync(join(tmpdir(), "aidlc-migrated-documents-")));
const git = (...args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
try {
  importDocumentTools(checkout, revision, root);
  assert.equal(importDocumentTools(checkout, revision, root).length, 2);
  git("init", "-q");
  git("add", ".agents");
  git(
    "-c",
    "user.name=Integration",
    "-c",
    "user.email=integration@example.invalid",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "Migrated original runtimes",
  );
  const pin = git("rev-parse", "HEAD");
  function cli(tool: string, args: string[]) {
    return execFileSync(
      process.execPath,
      [resolve("bin/cli.js"), ...args, "--project", root, "--tool", tool, "--revision", pin],
      { encoding: "utf8", timeout: 300000 },
    );
  }
  const svg = join(root, "figure.svg"),
    markdown = join(root, "report.md"),
    docx = join(root, "report.docx");
  writeFileSync(
    svg,
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="30"><rect width="80" height="30" fill="navy"/></svg>',
  );
  writeFileSync(markdown, "# 迁移验收\n\n实际文档与嵌入图像\n\n![figure](figure.svg)\n");
  cli("document.render", ["export", "svg", svg, "--to", "png"]);
  const png = readFileSync(join(root, "figure.png"));
  assert.equal(png.readUInt32BE(16), 80);
  assert.equal(png.readUInt32BE(20), 30);
  cli("document.render", ["export", "md", markdown, "--to", "docx"]);
  const zip = await JSZip.loadAsync(readFileSync(docx), { checkCRC32: true });
  assert.match(await zip.file("word/document.xml")!.async("string"), /实际文档与嵌入图像/);
  assert(Object.keys(zip.files).some((key) => key.startsWith("word/media/")));
  cli("document.render", ["export", "md", markdown, "--to", "pdf"]);
  assert(readFileSync(join(root, "report.pdf")).subarray(0, 5).equals(Buffer.from("%PDF-")));
  assert(JSON.parse(cli("document.docx-style", ["docx", "inspect", docx, "--json"])).document.paragraphs > 0);
  const styled = join(root, "styled.docx");
  cli("document.docx-style", ["docx", "beautify", docx, "--output", styled]);
  await validateDocxAgainst(styled, docx);
  console.log(
    "PASS: migrated production tool CLI rendered PNG, DOCX, PDF and independently validated styled DOCX",
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
