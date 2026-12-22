/**
 * Harness manifest types — defines the contract for each platform distribution.
 *
 * Each harness implements this interface to declare how core/ artifacts map
 * into that platform's filesystem layout.
 */

export interface CoreDirMapping {
  /** Source directory under core/ */
  src: string;
  /** Destination directory under the harness output dir */
  dst: string;
}

export const coreDirs: CoreDirMapping[] = ["tools", "knowledge", "skills"].map(directory => ({
  src: directory,
  dst: directory,
}));

export interface HarnessFile {
  /** Source file relative to harness/<name>/ */
  src: string;
  /** Destination file relative to the harness output dir */
  dst: string;
  /** If true, file lands at the project root (outside the harness dir) */
  projectRoot?: boolean;
}

export interface PluginConfig {
  /** Directory inside a plugin package that holds the harness-specific manifest */
  manifestDir: string;
  /** Plugin kind identifier for this harness */
  kind: string;
}

export interface EntryOptions {
  /** Host-specific entry description (what it does and when to use it) */
  description?: string;
}

export interface HarnessManifest {
  /** Harness identifier (for example kiro-cli, claude, codebuddy, qoder, or zcode) */
  name: string;
  /** Target directory name in the user's project (e.g. .kiro, .claude) */
  harnessDir: string;
  /** Path to the shared SKILL.md within the dist output */
  skillEntryPath: string;

  /** Core directories to copy from core/ into dist/<harness>/<harnessDir>/ */
  coreDirs: CoreDirMapping[];
  /** Harness-authored files (not from core/) to copy into dist */
  harnessFiles: HarnessFile[];

  /** Host-specific rendering of the shared entry */
  entry?: EntryOptions;
  /** Rewrite distributed method skills for a host's own skill front matter and path variables */
  skillStyle?: "claude";
  /** Harness files whose `version` field is set from package.json at build time */
  versionedFiles?: string[];

  /** Plugin configuration for this harness */
  plugin?: PluginConfig;
}
