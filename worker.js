// Cloudflare Worker: keeps your Gemini key secret.
// Settings needed: GEMINI_KEY (Secret), SITE_ORIGIN and KNOWLEDGE_URL (Text)
const MODEL = "gemini-3.5-flash-lite";

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.SITE_ORIGIN,
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS"
    };
    const out = (body, status = 200) => Response.json(body, { status, headers: cors });

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return out({ error: "Send a POST request" }, 405);
    if (request.headers.get("Origin") !== env.SITE_ORIGIN) return out({ error: "Not allowed" }, 403);

    try {
      const { lang, history } = await request.json();
      const contents = history.slice(-9).map(m => ({
        role: m.role === "model" ? "model" : "user",
        parts: [{ text: String(m.text).slice(0, 1000) }]
      }));
      const k = await fetch(env.KNOWLEDGE_URL);
      const knowledge = k.ok ? await k.text() : "";
      const language = lang === "ur-PK" ? "Urdu, written in Urdu script" : "English";
      const system = `You are Nayfam's assistant. Reply in ${language}, in 1-3 short sentences, no markdown.
Use these notes for questions about Nayfam. If the answer is not there, say you don't know.

${knowledge}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents })
        }
      );
      const data = await res.json();
      if (!res.ok) return out({ error: data.error?.message || "Gemini error" }, 502);
      const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
      return reply ? out({ reply }) : out({ error: "Empty reply, try again" }, 502);
    } catch {
      return out({ error: "Bad request" }, 400);
    }
  }
};
