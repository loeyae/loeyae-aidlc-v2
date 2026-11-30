import { execFileSync } from "node:child_process";

/** Read only ordinary blobs from a commit explicitly selected by the caller. */
export class ProjectRevision {
  constructor(
    private root: string,
    readonly revision: string,
  ) {
    if (
      !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision) ||
      this.git("cat-file", "-t", revision).toString().trim() !== "commit"
    ) {
      throw Error("Expected a trusted full Git commit for --revision");
    }
  }

  private git(...args: string[]) {
    return execFileSync("git", ["--no-replace-objects", "--literal-pathspecs", "-C", this.root, ...args], {
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  }

  files(directory: string): string[] {
    const entries = this.git("ls-tree", "-z", this.revision + ":" + directory)
      .toString()
      .split("\0")
      .filter(Boolean);
    return entries.map((entry) => {
      const match = /^100(?:644|755) blob [a-f0-9]+\t([a-zA-Z0-9_.-]+)$/.exec(entry);
      if (!match) throw Error("Expected a flat directory of regular runtime files");
      return match[1];
    });
  }

  read(file: string, maxSize: number): Buffer {
    const entry = this.git("ls-tree", "-z", this.revision, "--", file).toString();
    const separator = entry.indexOf("\t");
    const match = /^100(?:644|755) blob ([a-f0-9]+)$/.exec(entry.slice(0, separator));
    if (!match || entry.slice(separator + 1) !== file + "\0")
      throw Error("Missing or non-regular pinned file: " + file);
    if (Number(this.git("cat-file", "-s", match[1]).toString()) > maxSize)
      throw Error("Oversized pinned file: " + file);
    return this.git("cat-file", "blob", match[1]);
  }
}
