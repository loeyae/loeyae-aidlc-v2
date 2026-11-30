import { createHash } from "node:crypto";
export type Sha256Digest = `sha256:${string}`;
export function canonicalJson(
  value: unknown,
  invalid: (message: string) => never = (message) => {
    throw new TypeError(message);
  },
): string {
  if (value === null) return "null";
  if (typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return invalid("canonical JSON cannot contain a non-finite number");
    return Object.is(value, -0) ? "0" : JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item, invalid)).join(",")}]`;
  if (typeof value === "object" && value !== null) {
    return `{${Object.keys(value)
      .sort()
      .map(
        (key) => `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key], invalid)}`,
      )
      .join(",")}}`;
  }
  return invalid(`canonical JSON cannot contain ${typeof value}`);
}

export function jsonDigest(value: unknown): Sha256Digest {
  return `sha256:${createHash("sha256").update(canonicalJson(value), "utf8").digest("hex")}` as Sha256Digest;
}

export function sha256FileDigest(value: Buffer | string): Sha256Digest {
  return `sha256:${createHash("sha256").update(value).digest("hex")}` as Sha256Digest;
}
