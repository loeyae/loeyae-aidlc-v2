import { existsSync, readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { AjvJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/ajv";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { confined, parseProjectYaml } from "./aidlc-project-rules.js";

const identifier = z.string().regex(/^[a-z][a-z0-9_.-]*$/);
const variable = z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/);
const timeout = z.number().int().min(1).max(600000).default(30000);
const serverConfig = z.discriminatedUnion("transport", [
  z.strictObject({
    transport: z.literal("stdio"),
    command: z.string().min(1),
    args: z.array(z.string()).default([]),
    env: z.record(variable, variable).default({}),
    timeoutMs: timeout,
  }),
  z.strictObject({
    transport: z.literal("http"),
    url: z.url(),
    bearerTokenEnv: variable.optional(),
    timeoutMs: timeout,
  }),
]);
const config = z.strictObject({ servers: z.record(identifier, serverConfig) });
type Server = z.infer<typeof serverConfig>;

function configuredServers(root: string) {
  const path = resolve(root, ".agents/mcp/servers.json");
  if (!existsSync(path)) return {};
  const source = readFileSync(confined(root, path), "utf8");
  JSON.parse(source); // Require JSON; the second parser also rejects duplicate keys.
  return config.parse(parseProjectYaml(source, path)).servers;
}
function environment(name: string) {
  const value = process.env[name];
  if (!value) throw Error(`Missing environment variable ${name}`);
  return value;
}
function transportFor(root: string, server: Server) {
  if (server.transport === "stdio") {
    const env = Object.fromEntries(Object.entries(server.env).map(([key, ref]) => [key, environment(ref)]));
    return new StdioClientTransport({
      command: server.command,
      args: server.args,
      cwd: root,
      env,
      stderr: "inherit",
    });
  }
  const url = new URL(server.url);
  const loopback = ["127.0.0.1", "[::1]", "localhost"].includes(url.hostname);
  if (
    url.username ||
    url.password ||
    url.hash ||
    !(url.protocol === "https:" || (loopback && url.protocol === "http:"))
  ) {
    throw Error("Use an HTTPS MCP endpoint or loopback HTTP, with credentials supplied separately");
  }
  const headers: Record<string, string> = {};
  if (server.bearerTokenEnv) headers.Authorization = `Bearer ${environment(server.bearerTokenEnv)}`;
  return new StreamableHTTPClientTransport(url, {
    requestInit: { headers, redirect: "error" },
    fetch: (input, init) => {
      const deadline = AbortSignal.timeout(server.timeoutMs);
      return fetch(input, {
        ...init,
        signal: init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline,
      });
    },
  });
}
async function collectPages<T>(fetchPage: (cursor?: string) => Promise<{ items: T[]; next?: string }>) {
  const items: T[] = [],
    seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await fetchPage(cursor);
    items.push(...page.items);
    cursor = page.next;
    if (cursor && seen.has(cursor)) throw Error("MCP returned a repeated pagination cursor");
    if (cursor) seen.add(cursor);
  } while (cursor);
  return items;
}

export type McpAction =
  | { kind: "inspect" }
  | { kind: "call"; tool: string; input: Record<string, unknown> }
  | { kind: "read"; uri: string };
export async function invokeProjectMcp(project: string, id: string, action: McpAction) {
  const root = realpathSync(project);
  const servers: Record<string, Server> = configuredServers(root);
  if (!Object.hasOwn(servers, id)) throw Error(`Unknown project MCP server: ${id}`);
  const server = servers[id],
    transport = transportFor(root, server);
  const client = new Client({ name: "loeyae-aidlc", version: "1" });
  const options = { timeout: server.timeoutMs, signal: AbortSignal.timeout(server.timeoutMs) };
  try {
    await client.connect(transport, options);
    if (action.kind === "read") return await client.readResource({ uri: action.uri }, options);
    const capabilities = client.getServerCapabilities();
    const tools = capabilities?.tools
      ? await collectPages(async (cursor) => {
          const page = await client.listTools({ cursor }, options);
          return { items: page.tools, next: page.nextCursor };
        })
      : [];
    if (action.kind === "inspect") {
      const resources = capabilities?.resources
        ? await collectPages(async (cursor) => {
            const page = await client.listResources({ cursor }, options);
            return { items: page.resources, next: page.nextCursor };
          })
        : [];
      const resourceTemplates = capabilities?.resources
        ? await collectPages(async (cursor) => {
            try {
              const page = await client.listResourceTemplates({ cursor }, options);
              return { items: page.resourceTemplates, next: page.nextCursor };
            } catch (error) {
              if (error instanceof McpError && error.code === ErrorCode.MethodNotFound) return { items: [] };
              throw error;
            }
          })
        : [];
      return { server: id, capabilities, tools, resources, resourceTemplates };
    }
    const tool = tools.find((item) => item.name === action.tool);
    if (!tool) throw Error(`MCP server ${id} does not expose ${action.tool}`);
    const result = new AjvJsonSchemaValidator().getValidator(tool.inputSchema)(action.input);
    if (!result.valid) throw Error(`Invalid arguments for ${id}/${action.tool}: ${result.errorMessage}`);
    return await client.callTool({ name: tool.name, arguments: action.input }, undefined, options);
  } finally {
    if (transport instanceof StreamableHTTPClientTransport && transport.sessionId) {
      await transport.terminateSession().catch(() => {});
    }
    await client.close();
  }
}

export function printMcpResult(result: Awaited<ReturnType<typeof invokeProjectMcp>>) {
  console.log(JSON.stringify(result));
  if ("isError" in result && result.isError) process.exitCode = 1;
}
export function inputObject(payload?: string): Record<string, unknown> {
  return z.record(z.string(), z.unknown()).parse(JSON.parse(payload ?? "{}"));
}
export async function runProjectMcp(args: string[]) {
  const usage =
    "mcp list | inspect <server> | call <server> <tool> -- <JSON object> | read <server> <URI> [--project <root>]";
  if (!args.length || args[0] === "--help") {
    console.log(usage);
    return;
  }
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { project: { type: "string" } },
  });
  const [mode, server, member, payload] = positionals;
  const project = realpathSync(values.project ?? process.cwd());
  if (mode === "list" && positionals.length === 1) {
    console.log(JSON.stringify(Object.keys(configuredServers(project)).sort()));
    return;
  }
  if (mode === "inspect" && positionals.length === 2)
    return printMcpResult(await invokeProjectMcp(project, server, { kind: mode }));
  if (mode === "read" && positionals.length === 3)
    return printMcpResult(await invokeProjectMcp(project, server, { kind: mode, uri: member }));
  if (mode === "call" && [3, 4].includes(positionals.length))
    return printMcpResult(
      await invokeProjectMcp(project, server, { kind: mode, tool: member, input: inputObject(payload) }),
    );
  throw Error(usage);
}
