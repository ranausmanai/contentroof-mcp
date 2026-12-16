# ContentRoof MCP Server
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-ranausmanai-contentroof-mcp-95da23d7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-ranausmanai-contentroof-mcp-95da23d7)


**Generate finished, narrated 1080p videos (explainers, 3D science simulations, data stories, product films, cartoons, and microdramas) directly from Claude, ChatGPT, Claude Code, Cursor, VS Code, or any MCP-compatible AI agent.**

- **Hosted Remote MCP Endpoint:** `https://contentroof.com/mcp`
- **Transport:** Streamable HTTP
- **Authentication:** OAuth 2.1 with PKCE (interactive clients) or Bearer Personal Access Key (headless agents / scripts)
- **Docs & Setup:** [https://contentroof.com/mcp](https://contentroof.com/mcp)
- **Pricing:** Free tier includes **3 videos/month** (720p, no credit card). Paid plans start at **$9/month** (15 finished 1080p videos, **$0.60/video**).

---

## Why ContentRoof MCP?

Most AI video APIs return a silent 5-second clip that still requires a script, TTS voiceover, captions, music, and timeline editing. ContentRoof renders the **complete finished MP4** on its servers:

- **No stock footage** for explainers: animated vector line drawings matched by meaning (~10,000 open-source drawings), maps, counters, timelines, and rising/falling charts.
- **Real 3D physics & anatomy simulations** synchronized word-for-word to the narration (heart, lungs, DNA, orbits, electricity, engines, optics, and more).
- **14 native languages** with natural neural voices and exact word-by-word captions: English, German, French, Spanish, Polish, Italian, Portuguese, Arabic (RTL), Urdu (Nastaliq), Hindi, Russian, Japanese, Korean, and Chinese.
- **Vertical 9:16** (YouTube Shorts, Instagram Reels, TikTok), **16:9** (YouTube), or **1:1** (Square).

---

## Quick Start

### 1. Claude (Web / Desktop Connectors) & ChatGPT
1. Open **Settings -> Connectors** (Claude) or **Apps / Connectors** (ChatGPT).
2. Add a custom remote MCP server with URL:
   ```text
   https://contentroof.com/mcp
   ```
3. Complete the OAuth 2.1 sign-in with your ContentRoof account (free to create, no credit card).

### 2. Claude Code
```bash
claude mcp add --transport http contentroof https://contentroof.com/mcp
```

### 3. Cursor (`~/.cursor/mcp.json` or `.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "contentroof": {
      "url": "https://contentroof.com/mcp"
    }
  }
}
```

### 4. VS Code (`.vscode/mcp.json`)
```json
{
  "servers": {
    "contentroof": {
      "type": "http",
      "url": "https://contentroof.com/mcp"
    }
  }
}
```

### 5. Headless Agents / CI (Personal Access Key)
Create a Personal Access Key in your ContentRoof account settings and send it as an `Authorization: Bearer <token>` header to `https://contentroof.com/mcp`.

---

## Available MCP Tools

| Tool | Description |
|---|---|
| `read_guide` | Read ContentRoof formatting, visual style, or 3D simulation guides (`contentroof://guide/{topic}`). |
| `write_script` | Generate a structured, fact-checked script from a one-line topic or idea. |
| `get_script` | Retrieve an existing script draft. |
| `check_script` | Validate script syntax, timing, pronunciation, and visual cues before rendering. |
| `find_drawings` | Search the ~10,000 open-source vector drawing library by meaning. |
| `create_video` | Start rendering a finished narrated MP4 (voice, captions, visuals, and music) on ContentRoof's servers. |
| `get_video` | Check render status and get the finished video URL and preview card. |
| `list_videos` | List videos created on the connected account. |
| `make_publishing_kit` | Generate YouTube titles, descriptions, tags, social captions, and threads from a video script. |
| `get_account` | Check current plan, monthly allowance, and remaining video quota. |

### Built-in Prompts
- `make_a_video(idea, kind?)`: End-to-end prompt to turn any idea into a finished video (`explainer`, `story`, `lesson`, `cartoon`, `simulation`, `race`, `receipt`, etc.).
- `animate_my_script(script)`: Turn your own script or plain paragraphs into an animated, narrated video.

---

## Plans & Pricing (December 2026)

Videos created via MCP count toward your normal ContentRoof monthly allowance (no separate API markup or credit packs):

| Plan | Monthly Price | Videos / month | Resolution | Cost per finished video |
|---|---|---|---|---|
| **Free** | $0 (no card) | 3 (1 premium + 1 microdrama) | 720p | $0 |
| **Starter** | $9/mo ($90/yr) | 15 (10 premium + 5 microdramas) | 1080p | $0.60 |
| **Pro** | $19/mo ($190/yr) | 35 (25 premium + 12 microdramas) | 1080p | $0.54 |
| **Studio** | $49/mo ($490/yr) | 100 (50 premium + 25 microdramas) | 1080p | $0.49 |

Verified `.edu` and `.ac` teachers and students get ContentRoof Pro free at [contentroof.com/educators](https://contentroof.com/educators).

---

## More from ContentRoof

- [ContentRoof Web Studio](https://contentroof.com)
- [Social Autopilot (Agentic Instagram Reels Scheduler)](https://contentroof.com/agentic-social-media-scheduler)
- [3D Physics & Anatomy Simulations](https://contentroof.com/3d-simulations)
- [AI Microdrama Generator](https://contentroof.com/ai-microdrama-generator)
- [Best Free AI Video Generators Compared (December 2026)](https://contentroof.com/best-free-ai-video-generators)
- [ContentRoof Lab (Engineering & Research Notes)](https://contentroof.com/lab)

## Support

Email: `support@contentroof.com`
