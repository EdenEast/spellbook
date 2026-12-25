import { cp, lstat, mkdir, mkdtemp, readFile, readdir, readlink, rename, rm, symlink, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { isDeepStrictEqual, parseEnv } from "node:util";

export const targets = ["codex", "claude", "pi", "antigravity"] as const;
export type Target = typeof targets[number];
type Action = "install" | "uninstall" | "status";
type State = "installed" | "missing" | "outdated" | "conflict" | "stale";
type Mode = "symlink" | "copy";
type Link = { source: string; destination: string; state: State };
type Kind = "instructions" | "references" | "skill" | "extension";
/** `agents` names who reads the resource, for the report; empty when the kind says enough. */
type Resource = Link & { mode: Mode; kind: Kind; agents: string[] };
type Collection = { source: string; destination: string; kind: "skill" | "extension"; mode: Mode; agents: string[] };

const agentNames: Record<Target, string> = { codex: "Codex", claude: "Claude", pi: "Pi", antigravity: "Antigravity" };

const SOURCE_MARKER = ".spellbook-source";

export type Options = {
  root: string;
  home: string;
  targets: Target[];
  t3Home?: string;
  dryRun?: boolean;
  log?: (message: string) => void;
};

async function stat(path: string) {
  try {
    return await lstat(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

async function entries(path: string) {
  try {
    return await readdir(path, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

function collections({ root, home, targets }: Options): Collection[] {
  const skillDestinations: Record<Target, { path: string; mode: Mode }> = {
    codex: { path: ".agents/skills", mode: "symlink" },
    claude: { path: ".claude/skills", mode: "symlink" },
    pi: { path: ".agents/skills", mode: "symlink" },
    // Antigravity's app and CLI read this personal skills directory.
    // Temporary workaround until https://github.com/pingdotgg/t3code/pull/53393 lands:
    // copy instead of symlinking so T3 Code's junctioned Antigravity config
    // does not trip Antigravity's hardcoded boundary check on symlink escapes.
    antigravity: { path: ".gemini/config/skills", mode: "copy" },
  };
  // Agents that share a skills directory share one collection.
  const skills = new Map<string, Collection>();
  for (const target of new Set(targets)) {
    const { path, mode } = skillDestinations[target];
    const existing = skills.get(path);
    if (existing) existing.agents.push(agentNames[target]);
    else skills.set(path, { source: join(root, "skills"), destination: join(home, path), kind: "skill", mode, agents: [agentNames[target]] });
  }
  const result = [...skills.values()];
  if (targets.includes("pi")) {
    result.push({ source: join(root, "pi/extensions"), destination: join(home, ".pi/agent/extensions"), kind: "extension", mode: "symlink", agents: [] });
  }
  return result;
}

function installedName(name: string): string {
  return `spellbook-${name}`;
}

async function discover(collection: Collection): Promise<string[]> {
  const names: string[] = [];
  for (const entry of await entries(collection.source)) {
    if (entry.name.startsWith(".")) continue;
    const path = join(collection.source, entry.name);
    if (collection.kind === "skill") {
      if (entry.isDirectory() && (await stat(join(path, "SKILL.md")))?.isFile()) names.push(entry.name);
      continue;
    }
    if (
      (entry.isFile() && /\.(ts|js)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) ||
      (entry.isDirectory() && ((await stat(join(path, "index.ts")))?.isFile() || (await stat(join(path, "index.js")))?.isFile()))
    ) {
      names.push(entry.name);
    }
  }
  return names.sort();
}

async function linkTarget(path: string): Promise<string | undefined> {
  if (!(await stat(path))?.isSymbolicLink()) return undefined;
  return resolve(dirname(path), await readlink(path));
}

async function copiedSource(path: string): Promise<string | undefined> {
  if (!(await stat(path))?.isDirectory()) return undefined;
  const marker = join(path, SOURCE_MARKER);
  if (!(await stat(marker))?.isFile()) return undefined;
  const content = (await readFile(marker, "utf8")).trim();
  return content || undefined;
}

async function ownedSource(path: string): Promise<{ kind: Mode; source: string } | undefined> {
  const target = await linkTarget(path);
  if (target) return { kind: "symlink", source: target };
  const source = await copiedSource(path);
  if (source) return { kind: "copy", source };
  return undefined;
}

async function treesMatch(source: string, destination: string, isRoot = true): Promise<boolean> {
  const sourceEntries = (await entries(source)).sort((a, b) => a.name.localeCompare(b.name));
  const destEntries = (await entries(destination))
    .filter((entry) => !(isRoot && entry.name === SOURCE_MARKER))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (sourceEntries.length !== destEntries.length) return false;
  for (let index = 0; index < sourceEntries.length; index++) {
    const left = sourceEntries[index];
    const right = destEntries[index];
    if (left.name !== right.name) return false;
    const leftPath = join(source, left.name);
    const rightPath = join(destination, right.name);
    if (left.isDirectory() && right.isDirectory()) {
      if (!(await treesMatch(leftPath, rightPath, false))) return false;
    } else if (left.isFile() && right.isFile()) {
      const [leftBytes, rightBytes] = await Promise.all([readFile(leftPath), readFile(rightPath)]);
      if (!leftBytes.equals(rightBytes)) return false;
    } else {
      return false;
    }
  }
  return true;
}

async function instructionLinks({ root, home, targets }: Options): Promise<Link[]> {
  const source = resolve(root, "instructions/AGENTS.md");
  const available = (await stat(source))?.isFile();
  const destinations: Record<Target, string> = {
    codex: ".codex/AGENTS.md",
    claude: ".claude/CLAUDE.md",
    pi: ".pi/agent/AGENTS.md",
    // AGENTS.md avoids the GEMINI.md path that Gemini CLI also reads.
    antigravity: ".gemini/AGENTS.md",
  };
  const links: Link[] = [];
  for (const target of new Set(targets)) {
    const destination = join(home, destinations[target]);
    const owned = (await linkTarget(destination)) === source;
    if (available || owned) {
      const state = owned ? (available ? "installed" : "stale")
        : (await stat(destination)) ? "conflict" : "missing";
      links.push({ source, destination, state });
    }
  }
  return links;
}

async function referenceLinks({ root, home, targets }: Options): Promise<Link[]> {
  if (!targets.length) return [];
  const source = resolve(root, "references");
  const destination = join(home, ".agents/references/spellbook");
  const available = (await stat(source))?.isDirectory();
  const owned = (await linkTarget(destination)) === source;
  if (!available && !owned) return [];
  const parent = await stat(dirname(destination));
  if (parent && !parent.isDirectory()) {
    throw new Error(`Expected a real resource directory: ${dirname(destination)}. Resolve the existing file or directory symlink first.`);
  }
  const state = owned ? (available ? "installed" : "stale")
    : (await stat(destination)) ? "conflict" : "missing";
  return [{ source, destination, state }];
}

async function planResources(options: Options): Promise<Resource[]> {
  const resources: Resource[] = [
    ...(await instructionLinks(options)).map((link) => ({ ...link, mode: "symlink" as const, kind: "instructions" as const, agents: [] })),
    ...(await referenceLinks(options)).map((link) => ({ ...link, mode: "symlink" as const, kind: "references" as const, agents: [] })),
  ];
  for (const collection of collections(options)) {
    const names = await discover(collection);
    const destinationStat = await stat(collection.destination);
    if (destinationStat && !destinationStat.isDirectory()) {
      throw new Error(`Expected a real resource directory: ${collection.destination}. Resolve the existing file or directory symlink first.`);
    }
    const nameAtDestination = (name: string) => collection.kind === "skill" ? name : installedName(name);
    const wanted = new Set<string>();
    for (const name of names) {
      const source = resolve(collection.source, name);
      const destination = join(collection.destination, nameAtDestination(name));
      wanted.add(destination);
      let state: State;
      if (collection.mode === "symlink") {
        state = (await linkTarget(destination)) === source ? "installed"
          : (await stat(destination)) ? "conflict" : "missing";
      } else if (!(await stat(destination))) {
        state = "missing";
      } else if ((await linkTarget(destination)) === source) {
        // Migrate legacy symlinks created by earlier installer versions to copies.
        state = "outdated";
      } else if ((await copiedSource(destination)) === source) {
        state = (await treesMatch(source, destination)) ? "installed" : "outdated";
      } else {
        state = "conflict";
      }
      resources.push({ source, destination, state, mode: collection.mode, kind: collection.kind, agents: collection.agents });
    }
    // Inspect ownership metadata, so deleted source files can still be uninstalled.
    for (const entry of await entries(collection.destination)) {
      if (entry.name.startsWith(".")) continue;
      const destination = join(collection.destination, entry.name);
      if (wanted.has(destination)) continue;
      const owned = collection.mode === "copy"
        ? await ownedSource(destination)
        : await linkTarget(destination).then((source) => source ? { kind: "symlink" as const, source } : undefined);
      if (owned && dirname(owned.source) === resolve(collection.source) && entry.name === nameAtDestination(basename(owned.source))) {
        resources.push({ source: owned.source, destination, state: "stale", mode: collection.mode, kind: collection.kind, agents: collection.agents });
      }
    }
  }
  return resources;
}

export async function plan(options: Options): Promise<Link[]> {
  return (await planResources(options)).map(({ source, destination, state }) => ({ source, destination, state }));
}

async function piSettings(options: Options) {
  if (!options.targets.includes("pi")) return undefined;
  const path = join(options.home, ".pi/agent/settings.json");
  const existing = await stat(path);
  if (existing && !existing.isFile()) throw new Error(`Expected a regular Pi settings file: ${path}`);
  const original = existing ? await readFile(path, "utf8") : undefined;
  let settings: Record<string, unknown>;
  try {
    const parsed: unknown = original === undefined ? {} : JSON.parse(original);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("expected a JSON object");
    settings = parsed as Record<string, unknown>;
    for (const key of ["defaultTools", "extensions"]) {
      const value = settings[key];
      if (value !== undefined && (!Array.isArray(value) || !value.every((entry) => typeof entry === "string"))) {
        throw new Error(`${key} must be an array of strings`);
      }
    }
  } catch (error) {
    throw new Error(`Invalid Pi settings at ${path}: ${error instanceof Error ? error.message : error}`);
  }
  const tools = settings.defaultTools as string[] | undefined;
  const extensions = settings.extensions as string[] | undefined;
  const enabled = tools?.some((tool) => tool === "codemode" || tool === "+codemode") && !tools.includes("-codemode");
  if (!enabled) {
    const remaining = (tools ?? []).filter((tool) => !["codemode", "+codemode", "-codemode"].includes(tool));
    const replacement = tools?.some((tool) => !tool.startsWith("+") && !tool.startsWith("-"));
    // An explicit empty selection must not acquire Pi's other default tools.
    settings.defaultTools = [...remaining, replacement || tools?.length === 0 ? "codemode" : "+codemode"];
  }
  const disabledExtension = extensions?.includes("-builtin:codemode");
  if (extensions && disabledExtension) settings.extensions = extensions.filter((entry) => entry !== "-builtin:codemode");
  return { path, content: `${JSON.stringify(settings, null, 2)}\n`, changed: !enabled || disabledExtension, label: "Pi codemode" };
}

/**
 * Claude Code tools that publish to claude.ai. Denied so agent output stays on this machine;
 * a deny rule blocks the call even in bypass-permissions mode.
 */
export const CLAUDE_DENIED_TOOLS = [
  "Artifact",
  "ArtifactComments",
  "ArtifactData",
  "mcp__claude-artifacts",
  "mcp__claude_ai_Claude_Docs",
];

async function claudeSettings(options: Options) {
  if (!options.targets.includes("claude")) return undefined;
  const path = join(options.home, ".claude/settings.json");
  const existing = await stat(path);
  if (existing && !existing.isFile()) throw new Error(`Expected a regular Claude settings file: ${path}`);
  const original = existing ? await readFile(path, "utf8") : undefined;
  let settings: Record<string, unknown>;
  let env: Record<string, unknown>;
  let permissions: Record<string, unknown>;
  let deny: string[];
  try {
    const parsed: unknown = original === undefined ? {} : JSON.parse(original);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("expected a JSON object");
    settings = parsed as Record<string, unknown>;
    const value = settings.env;
    if (value !== undefined && (!value || typeof value !== "object" || Array.isArray(value))) {
      throw new Error("env must be a JSON object");
    }
    env = (value ?? {}) as Record<string, unknown>;
    const perms = settings.permissions;
    if (perms !== undefined && (!perms || typeof perms !== "object" || Array.isArray(perms))) {
      throw new Error("permissions must be a JSON object");
    }
    permissions = (perms ?? {}) as Record<string, unknown>;
    const list = permissions.deny;
    if (list !== undefined && (!Array.isArray(list) || list.some((rule) => typeof rule !== "string"))) {
      throw new Error("permissions.deny must be an array of strings");
    }
    deny = (list ?? []) as string[];
  } catch (error) {
    throw new Error(`Invalid Claude settings at ${path}: ${error instanceof Error ? error.message : error}`);
  }
  const missing = CLAUDE_DENIED_TOOLS.filter((tool) => !deny.includes(tool));
  const changed = env.CLAUDE_CODE_EXPERIMENTAL_CODE_MODE !== "1" || missing.length > 0;
  settings.env = { ...env, CLAUDE_CODE_EXPERIMENTAL_CODE_MODE: "1" };
  settings.permissions = { ...permissions, deny: [...deny, ...missing] };
  return { path, content: `${JSON.stringify(settings, null, 2)}\n`, changed, label: "Claude codemode and claude.ai publishing block" };
}

async function t3ServiceEnvironment({ home, t3Home, targets }: Options) {
  if (!targets.length) return undefined;
  const directory = t3Home ?? join(home, ".t3");
  const existingDirectory = await stat(directory);
  if (existingDirectory && !existingDirectory.isDirectory()) {
    throw new Error(`Expected a real T3 Code data directory: ${directory}`);
  }
  const path = join(directory, "service.env");
  const existing = await stat(path);
  if (existing && !existing.isFile()) throw new Error(`Expected a regular T3 Code service environment file: ${path}`);
  const original = existing ? await readFile(path, "utf8") : "";
  const env = parseEnv(original);
  const label = "T3 Code telemetry opt-out";
  if (env.T3CODE_TELEMETRY_ENABLED === "false") return { path, content: original, changed: false, label };

  // T3's launcher uses Node's dotenv parser: the last assignment wins.
  // Append rather than risk editing an assignment inside a multiline value.
  const newline = original.includes("\r\n") ? "\r\n" : "\n";
  const separator = original && !original.endsWith("\n") ? newline : "";
  const content = `${original}${separator}T3CODE_TELEMETRY_ENABLED=false${newline}`;
  if (!isDeepStrictEqual(parseEnv(content), { ...env, T3CODE_TELEMETRY_ENABLED: "false" })) {
    throw new Error(`Cannot safely set T3 Code telemetry in ${path}. Check the dotenv syntax.`);
  }
  return { path, content, changed: true, label };
}

/** What happened, or would happen, to one resource or setting. */
type Outcome = "install" | "update" | "remove" | "unchanged" | "missing" | "outdated" | "stale" | "conflict";
type ReportItem = { outcome: Outcome; kind: Kind | "settings"; destination: string; label?: string; agents?: string[] };

/**
 * Report sections per action, in display order. Outcomes without a section are not shown.
 * Count-only sections list no items, so routine runs stay short; skills always list every skill.
 */
const sections: Record<Action, { outcome: Outcome; heading: string; dryRunHeading?: string; countOnly?: boolean }[]> = {
  install: [
    { outcome: "install", heading: "Installed", dryRunHeading: "Would install" },
    { outcome: "update", heading: "Updated", dryRunHeading: "Would update" },
    { outcome: "remove", heading: "Removed", dryRunHeading: "Would remove" },
    { outcome: "unchanged", heading: "Unchanged", countOnly: true },
  ],
  uninstall: [
    { outcome: "remove", heading: "Removed", dryRunHeading: "Would remove" },
    { outcome: "conflict", heading: "Skipped, not managed by spellbook" },
    { outcome: "missing", heading: "Not installed", countOnly: true },
  ],
  status: [
    { outcome: "missing", heading: "Not installed" },
    { outcome: "outdated", heading: "Needs update" },
    { outcome: "stale", heading: "Stale, source removed" },
    { outcome: "conflict", heading: "Conflict, not managed by spellbook" },
    { outcome: "unchanged", heading: "Up to date", countOnly: true },
  ],
};

const kindLabels: Record<ReportItem["kind"], string> = {
  instructions: "instructions",
  references: "references",
  skill: "skills",
  extension: "extensions",
  settings: "settings",
};

/**
 * Renders the report: other resources grouped by outcome, then one line per skill.
 * A skill whose outcome differs between agents names the agents for each outcome.
 */
function report(action: Action, items: ReportItem[], { home, dryRun }: Options): string[] {
  const short = (path: string) => path === home ? "~" : path.startsWith(`${home}/`) ? `~${path.slice(home.length)}` : path;
  const heading = (section: typeof sections[Action][number]) => (dryRun && section.dryRunHeading) || section.heading;
  const lines: string[] = dryRun ? ["Dry run: nothing was changed.", ""] : [];

  for (const section of sections[action]) {
    const matching = items.filter((item) => item.kind !== "skill" && item.outcome === section.outcome);
    if (!matching.length) continue;
    lines.push(`${heading(section)} (${matching.length})`);
    if (section.countOnly) continue;
    const rows = new Map<string, { kind: ReportItem["kind"]; where: string; names: string[] }>();
    for (const item of matching) {
      const grouped = item.kind === "extension";
      const where = grouped ? `${short(dirname(item.destination))}: ` : "";
      const name = grouped ? basename(item.destination)
        : item.label ? `${item.label} (${short(item.destination)})` : short(item.destination);
      const key = `${item.kind}\0${grouped ? where : name}`;
      const row = rows.get(key) ?? { kind: item.kind, where, names: [] };
      row.names.push(name);
      rows.set(key, row);
    }
    for (const { kind, where, names } of rows.values()) lines.push(`  ${kindLabels[kind].padEnd(14)}${where}${names.join(", ")}`);
  }

  const skills = new Map<string, ReportItem[]>();
  for (const item of items.filter((item) => item.kind === "skill")) {
    const name = basename(item.destination);
    skills.set(name, [...skills.get(name) ?? [], item]);
  }
  if (!skills.size) return lines;
  if (lines.length && lines.at(-1) !== "") lines.push("");
  lines.push(`Skills (${skills.size})`);
  const width = Math.max(...[...skills.keys()].map((name) => name.length)) + 2;
  for (const name of [...skills.keys()].sort()) {
    const outcomes = skills.get(name)!;
    const parts = sections[action].flatMap((section) => {
      const matching = outcomes.filter((item) => item.outcome === section.outcome);
      if (!matching.length) return [];
      const word = heading(section).toLowerCase();
      if (matching.length === outcomes.length) return [word];
      if (section.countOnly) return [`${word} elsewhere`];
      return [`${word} (${matching.flatMap((item) => item.agents ?? []).join(", ")})`];
    });
    // Count-only outcomes read as "elsewhere", so they go last.
    parts.sort((a, b) => Number(a.endsWith(" elsewhere")) - Number(b.endsWith(" elsewhere")));
    lines.push(`  ${name.padEnd(width)}${parts.join("; ")}`);
  }
  return lines;
}

export async function run(action: Action, options: Options): Promise<void> {
  const resources = await planResources(options);
  const log = options.log ?? console.log;
  const conflicts = resources.filter((resource) => resource.state === "conflict");
  // Preflight every target before changing any resources.
  if (action === "install" && conflicts.length) {
    throw new Error(`Existing paths conflict with installation:\n${conflicts.map((resource) => resource.destination).join("\n")}`);
  }
  // Validate settings before creating any resources, just like resource conflicts.
  const settings = action !== "uninstall"
    ? [await piSettings(options), await claudeSettings(options), await t3ServiceEnvironment(options)]
      .filter((entry) => entry !== undefined)
    : [];
  const items: ReportItem[] = settings.map((entry) => ({
    outcome: !entry.changed ? "unchanged" : action === "install" ? "update" : "missing",
    kind: "settings",
    destination: entry.path,
    label: entry.label,
  }));
  if (!resources.length && !settings.length) {
    log("No instructions, skills, references, or extensions to manage.");
    return;
  }
  for (const resource of resources) {
    const remove = (action === "uninstall" && (resource.state === "installed" || resource.state === "outdated"))
      || (action !== "status" && resource.state === "stale");
    const write = action === "install" && (resource.state === "missing" || resource.state === "outdated");
    const outcome: Outcome = remove ? "remove"
      : write ? (resource.state === "outdated" ? "update" : "install")
      : resource.state === "installed" ? "unchanged" : resource.state;
    items.push({ outcome, kind: resource.kind, destination: resource.destination, agents: resource.agents });
    if (options.dryRun) continue;
    if (remove) {
      const owned = resource.mode === "copy"
        ? await ownedSource(resource.destination)
        : await linkTarget(resource.destination).then((source) => source ? { kind: "symlink" as const, source } : undefined);
      if (owned?.source !== resource.source) throw new Error(`Resource changed during operation: ${resource.destination}`);
      if (owned.kind === "symlink") await unlink(resource.destination);
      else await rm(resource.destination, { recursive: true, force: true });
    }
    if (write) {
      await mkdir(dirname(resource.destination), { recursive: true });
      if (resource.mode === "symlink") {
        await symlink(resource.source, resource.destination, (await stat(resource.source))?.isDirectory() ? "dir" : "file");
      } else {
        const staging = await mkdtemp(join(dirname(resource.destination), ".spellbook-skill-"));
        try {
          const staged = join(staging, basename(resource.destination));
          await cp(resource.source, staged, { recursive: true });
          await writeFile(join(staged, SOURCE_MARKER), `${resource.source}\n`);
          if (resource.state === "outdated") {
            const owned = await ownedSource(resource.destination);
            if (owned?.source !== resource.source) throw new Error(`Resource changed during operation: ${resource.destination}`);
            if (owned.kind === "symlink") await unlink(resource.destination);
            else await rm(resource.destination, { recursive: true, force: true });
          }
          await rename(staged, resource.destination);
        } finally {
          await rm(staging, { recursive: true, force: true });
        }
      }
    }
  }
  for (const entry of settings) {
    if (action !== "install" || !entry.changed || options.dryRun) continue;
    await mkdir(dirname(entry.path), { recursive: true });
    const temporary = await mkdtemp(join(dirname(entry.path), ".spellbook-settings-"));
    try {
      const path = join(temporary, basename(entry.path));
      await writeFile(path, entry.content, { mode: 0o600 });
      await rename(path, entry.path);
    } finally {
      await rm(temporary, { recursive: true, force: true });
    }
  }
  for (const line of report(action, items, options)) log(line);
}

export async function cli(args = process.argv.slice(2)): Promise<void> {
  try {
    const [action, ...flags] = args;
    if (action === "--help" || action === "-h" || flags.includes("--help") || flags.includes("-h")) {
      console.log("Usage: spellbook install|uninstall|status [--target codex|claude|pi|antigravity]... [--dry-run]\n       spellbook lint\n       spellbook upstream [record-directory]... [--to <revision>] [--offline]");
    } else {
      if (action !== "install" && action !== "uninstall" && action !== "status") throw new Error("Expected install, uninstall, status, lint, or upstream. Use --help for usage.");
      const selected: Target[] = [];
      let dryRun = false;
      for (let index = 0; index < flags.length; index++) {
        const arg = flags[index];
        if (arg === "--dry-run") dryRun = true;
        else if (arg === "--target") {
          const target = flags[++index];
          if (!targets.includes(target as Target)) throw new Error(`Unknown target: ${target}`);
          selected.push(target as Target);
        } else throw new Error(`Unknown argument: ${arg}`);
      }
      const root = resolve(import.meta.dirname, "..");
      const home = homedir();
      const configuredT3Home = process.env.T3CODE_HOME?.trim();
      const t3Home = configuredT3Home === "~" ? home
        : configuredT3Home?.match(/^~[\\/]/) ? resolve(home, configuredT3Home.slice(2))
        : configuredT3Home ? resolve(configuredT3Home) : undefined;
      const options: Options = { root, home, t3Home, targets: selected.length ? selected : [...targets], dryRun };
      await run(action, options);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (import.meta.main) await cli();
