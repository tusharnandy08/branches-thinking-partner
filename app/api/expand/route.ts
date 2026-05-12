import Anthropic from "@anthropic-ai/sdk";
import { LENSES, LENS_BY_ID, type LensId } from "@/lib/lenses";

export const runtime = "nodejs";

type RootBody = {
  mode: "root";
  question: string;
};

type DeepenBody = {
  mode: "deepen";
  rootQuestion: string;
  lens: LensId;
  path: { title: string; summary: string }[];
};

type Body = RootBody | DeepenBody;

const MODEL = "claude-opus-4-7";

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY not set in .env.local" },
      { status: 500 }
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const client = new Anthropic({ apiKey });

  try {
    if (body.mode === "root") {
      const result = await expandRoot(client, body.question);
      return Response.json(result);
    } else if (body.mode === "deepen") {
      const result = await deepen(client, body);
      return Response.json(result);
    }
    return Response.json({ error: "Unknown mode" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return Response.json({ error: msg }, { status: 500 });
  }
}

async function expandRoot(client: Anthropic, question: string) {
  const lensInstructions = LENSES.map(
    (l) => `- "${l.id}" (${l.label}): ${l.prompt}`
  ).join("\n");

  const system = `You are a thinking partner that expands a hard question into 5 distinct framings. Each framing is a *lens* on the question — not an answer, but a way of looking. Your output is one node per lens.

Rules:
- Be specific. No generic platitudes. Each title and summary should be something a thoughtful person would actually say at a whiteboard.
- The "title" is the core claim, 5-9 words, sentence case, no trailing punctuation.
- The "summary" is 2-3 substantive sentences (~50-90 words). No preamble like "From this lens..." — just say the thing.
- Do not repeat the question back. Do not hedge.
- Output ONLY valid JSON matching the schema. No prose around it.`;

  const user = `Question: ${question}

Generate exactly 5 nodes, one per lens, in this order:
${lensInstructions}

Return JSON with this exact shape:
{
  "nodes": [
    { "lens": "skeptic", "title": "...", "summary": "..." },
    { "lens": "builder", "title": "...", "summary": "..." },
    { "lens": "historian", "title": "...", "summary": "..." },
    { "lens": "contrarian", "title": "...", "summary": "..." },
    { "lens": "first-principles", "title": "...", "summary": "..." }
  ]
}`;

  const resp = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = extractText(resp);
  const parsed = parseJSON<{
    nodes: { lens: LensId; title: string; summary: string }[];
  }>(text);

  return { nodes: parsed.nodes };
}

async function deepen(client: Anthropic, body: DeepenBody) {
  const lens = LENS_BY_ID[body.lens];
  if (!lens) throw new Error(`Unknown lens: ${body.lens}`);

  const pathText = body.path
    .map((p, i) => `  ${i + 1}. ${p.title} — ${p.summary}`)
    .join("\n");

  const system = `You are extending a thinking tree. The user is drilling deeper into one branch.

Your job: generate 3 sub-nodes that go *deeper* within the same lens. Each must sharpen, challenge, complicate, or build on the parent — never restate it. If the parent makes a claim, the children might: (a) name a sub-case where it does/doesn't hold, (b) push the reasoning one step further, (c) surface a tension the parent glossed over.

Rules:
- Title: 5-9 words, sentence case, no trailing punctuation. Distinct from any ancestor's title.
- Summary: 2-3 substantive sentences (~50-90 words). No preamble.
- Stay inside the lens (${lens.label}): ${lens.prompt}
- Output ONLY valid JSON. No prose around it.`;

  const user = `Original question: ${body.rootQuestion}

Path from root to the node being expanded:
${pathText}

Lens: ${lens.label} — ${lens.prompt}

Generate 3 sub-nodes that go deeper within this lens. Return JSON:
{
  "children": [
    { "title": "...", "summary": "..." },
    { "title": "...", "summary": "..." },
    { "title": "...", "summary": "..." }
  ]
}`;

  const resp = await client.messages.create({
    model: MODEL,
    max_tokens: 1500,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = extractText(resp);
  const parsed = parseJSON<{
    children: { title: string; summary: string }[];
  }>(text);

  return { children: parsed.children };
}

function extractText(resp: Anthropic.Messages.Message): string {
  return resp.content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}

function parseJSON<T>(text: string): T {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error(`Model did not return JSON. Got: ${trimmed.slice(0, 200)}`);
  }
  return JSON.parse(trimmed.slice(start, end + 1)) as T;
}
