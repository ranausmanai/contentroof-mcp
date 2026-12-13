#!/usr/bin/env node
/**
 * ContentRoof MCP stdio bridge for the hosted Streamable HTTP server (https://contentroof.com/mcp).
 * Supports standard MCP introspection (initialize, ping, tools/list, prompts/list, resources/list)
 * and forwards authenticated tool calls to https://contentroof.com/mcp using CONTENTROOF_API_KEY.
 */
import readline from "node:readline";

const ENDPOINT = process.env.CONTENTROOF_MCP_URL || "https://contentroof.com/mcp";
const API_KEY = process.env.CONTENTROOF_API_KEY || "";

const SERVER_INFO = {
  name: "contentroof",
  title: "ContentRoof",
  version: "1.0.0",
  websiteUrl: "https://contentroof.com/mcp",
};

const SCRIPT_ARGS = {
  script: { type: "string", description: "Script in ContentRoof format or plain paragraphs." },
  title: { type: "string", description: "Video title." },
  language: { type: "string", description: "Language code or name (14 supported languages, default English)." },
  format: { type: "string", enum: ["vertical", "wide", "square"], description: "Aspect ratio: vertical (9:16), wide (16:9), or square (1:1)." },
  data_format: { type: "object", description: "Structured data payload for bar chart race, money receipt, tier list, versus, or dossier formats." },
  animations: { type: "object", description: "Custom per-sentence animation definitions keyed by sentence id." },
};

const TOOLS = [
  {
    name: "read_guide",
    title: "Read a ContentRoof guide",
    description: "Read ContentRoof formatting, animation, data format, and 3D simulation guides. Start with 'overview'. Topics: overview, script, animations, formats, simulation, format:<kind>, simulation:<kit>.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string", description: 'Guide topic: overview, script, animations, formats, simulation, "format:<kind>", or "simulation:<kit>".' },
      },
      required: ["topic"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "write_script",
    title: "Write a script with ContentRoof's writers",
    description: "Research a topic and write a finished ContentRoof script for explainer, story, lesson, data, product, news, howto, cartoon, blueprint, or microdrama videos.",
    inputSchema: {
      type: "object",
      properties: {
        idea: { type: "string", description: "Topic, question, product, link, or facts for the video." },
        kind: { type: "string", description: "Video kind (default explainer)." },
        language: { type: "string", description: "Language code or name (default English)." },
        seconds: { type: "integer", minimum: 20, maximum: 120, description: "Target duration in seconds (default 60)." },
        data: { type: "string", description: "Optional numbers or facts for data stories and charts." },
        wait_seconds: { type: "integer", minimum: 0, maximum: 55, description: "Seconds to wait before returning a job_id (default 50)." },
      },
      required: ["idea"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
  {
    name: "get_script",
    title: "Get a script being written",
    description: "Check the status of an in-progress write_script job and retrieve the finished script.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string", description: "Job id returned by write_script." },
        wait_seconds: { type: "integer", minimum: 0, maximum: 55, description: "Seconds to wait for completion (default 20)." },
      },
      required: ["job_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "check_script",
    title: "Check a script before making it",
    description: "Validate a script, data format, or 3D simulation before rendering. Returns scenes, matched drawings, estimated duration, sentence ids, and any problems.",
    inputSchema: {
      type: "object",
      properties: SCRIPT_ARGS,
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "find_drawings",
    title: "Search the drawing library",
    description: "Search ContentRoof's 11,000+ animated vector drawings by meaning in any language and return exact drawing ids.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: 'Subject to draw, e.g. "steam locomotive", "broken heart", "volcano".' },
        limit: { type: "integer", minimum: 1, maximum: 30, description: "Maximum drawings to return (default 12)." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "create_video",
    title: "Make the video",
    description: "Render a finished narrated MP4 video on ContentRoof's servers with neural voice, animated scenes or 3D simulations, word-by-word captions, and music. Returns a video_id to poll via get_video.",
    inputSchema: {
      type: "object",
      properties: {
        ...SCRIPT_ARGS,
        brand: { type: "boolean", description: "Apply the connected account's brand kit (default true)." },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: "get_video",
    title: "Get a video's status and links",
    description: "Check rendering status for a video_id and retrieve the finished MP4 URL, poster image, and ContentRoof studio edit link.",
    inputSchema: {
      type: "object",
      properties: {
        video_id: { type: "string", description: "Video id returned by create_video." },
      },
      required: ["video_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "list_videos",
    title: "List videos made here",
    description: "List videos created on the connected ContentRoof account, newest first, with status and download links.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 50, description: "Maximum videos to list (default 20)." },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "get_account",
    title: "What the account has left",
    description: "Check the connected account's plan and remaining monthly quotas (videos, AI scripts, cinematic stories, 3D simulations, microdramas, expressive voices).",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "make_publishing_kit",
    title: "Write titles, captions and hashtags",
    description: "Generate YouTube titles, descriptions, social captions, hashtags, X threads, LinkedIn posts, and blog drafts from a video_id or script.",
    inputSchema: {
      type: "object",
      properties: {
        video_id: { type: "string", description: "Existing video_id from create_video." },
        script: { type: "string", description: "Or pass the video script directly." },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
];

const PROMPTS = [
  {
    name: "make_a_video",
    description: "Turn any idea into a finished narrated video on ContentRoof.",
    arguments: [
      { name: "idea", description: "What the video is about", required: true },
      { name: "kind", description: "explainer, story, lesson, cartoon, simulation, race, receipt (optional)", required: false },
    ],
  },
  {
    name: "animate_my_script",
    description: "Check and animate an existing script on ContentRoof.",
    arguments: [
      { name: "script", description: "The script (ContentRoof format or plain paragraphs)", required: true },
    ],
  },
];

const RESOURCES = [
  { uri: "contentroof://guide/overview", name: "guide-overview", title: "Guide: overview", mimeType: "text/markdown" },
  { uri: "contentroof://guide/script", name: "guide-script", title: "Guide: script", mimeType: "text/markdown" },
  { uri: "contentroof://guide/animations", name: "guide-animations", title: "Guide: animations", mimeType: "text/markdown" },
  { uri: "contentroof://guide/formats", name: "guide-formats", title: "Guide: formats", mimeType: "text/markdown" },
  { uri: "contentroof://guide/simulation", name: "guide-simulation", title: "Guide: simulation", mimeType: "text/markdown" },
];

const write = (msg) => process.stdout.write(`${JSON.stringify(msg)}\n`);

async function forwardRemote(req) {
  if (!API_KEY) {
    return {
      jsonrpc: "2.0",
      id: req.id,
      result: {
        isError: true,
        content: [
          {
            type: "text",
            text: "Set CONTENTROOF_API_KEY (Personal Access Key from https://contentroof.com -> Account -> Connected apps) or connect directly to the hosted OAuth 2.1 Streamable HTTP endpoint at https://contentroof.com/mcp.",
          },
        ],
      },
    };
  }
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(req),
  });
  const text = await res.text();
  try {
    const parsed = JSON.parse(text);
    if (parsed && parsed.jsonrpc === "2.0") return { ...parsed, id: req.id };
    return {
      jsonrpc: "2.0",
      id: req.id,
      result: { isError: !res.ok, content: [{ type: "text", text: parsed.error || text }] },
    };
  } catch {
    return {
      jsonrpc: "2.0",
      id: req.id,
      result: { isError: true, content: [{ type: "text", text: `HTTP ${res.status}: ${text.slice(0, 400)}` }] },
    };
  }
}

async function handle(req) {
  const { id, method, params } = req;
  if (method === "notifications/initialized" || method === "notifications/cancelled") return;
  if (id === undefined || id === null) return;

  if (method === "initialize") {
    return write({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params?.protocolVersion || "2025-03-26",
        capabilities: { tools: {}, prompts: {}, resources: {} },
        serverInfo: SERVER_INFO,
      },
    });
  }
  if (method === "ping") return write({ jsonrpc: "2.0", id, result: {} });
  if (method === "tools/list") return write({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  if (method === "prompts/list") return write({ jsonrpc: "2.0", id, result: { prompts: PROMPTS } });
  if (method === "resources/list") return write({ jsonrpc: "2.0", id, result: { resources: RESOURCES } });
  if (method === "resources/templates/list") {
    return write({
      jsonrpc: "2.0",
      id,
      result: {
        resourceTemplates: [
          { uriTemplate: "contentroof://guide/{topic}", name: "guide", title: "A ContentRoof guide", mimeType: "text/markdown" },
        ],
      },
    });
  }

  if (method === "tools/call" || method === "prompts/get" || method === "resources/read") {
    try {
      return write(await forwardRemote(req));
    } catch (e) {
      return write({ jsonrpc: "2.0", id, error: { code: -32603, message: String(e?.message || e) } });
    }
  }

  return write({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    void handle(JSON.parse(trimmed));
  } catch (e) {
    write({ jsonrpc: "2.0", id: null, error: { code: -32700, message: `Parse error: ${e.message}` } });
  }
});
