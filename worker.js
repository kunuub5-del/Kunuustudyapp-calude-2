// Kunuu AI server (Cloudflare Worker + Workers AI, free daily allowance).
// In the Worker settings add a "Workers AI" binding with the variable name AI. No API key needed.
const MODEL = '@cf/qwen/qwen3.8-27b';
const cors = {
  'Access-Control-Allow-Origin': 'https://localhost', // the Capacitor Android app
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const reply = (data, status = 200) => Response.json(data, { status, headers: cors });
const part = p => p.type === 'image'
  ? { type: 'image_url', image_url: { url: `data:${p.source.media_type};base64,${p.source.data}` } }
  : p;

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
    let messages;
    try {
      const raw = await request.text();
      if (raw.length > 3_000_000) return reply({ error: 'Too large' }, 413);
      messages = JSON.parse(raw).messages;
      if (!Array.isArray(messages) || !messages.length || messages.length > 10) throw 0;
      messages = messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: Array.isArray(m.content) ? m.content.map(part) : String(m.content) }));
    } catch { return reply({ error: 'Bad request' }, 400); }
    try {
      const out = await env.AI.run(MODEL, {
        messages: [{ role: 'system', content: 'You are a study tutor. Only help with study and exam questions.' }, ...messages],
        max_completion_tokens: 2000,
        reasoning_effort: 'low'
      });
      const text = out.choices?.[0]?.message?.content || out.response;
      return text ? reply({ text }) : reply({ error: 'Empty answer' }, 502);
    } catch (e) {
      console.log(e.message);
      return reply({ error: 'AI error' }, /3036|429|limit|allocation/i.test(e.message) ? 429 : 502);
    }
  }
};
