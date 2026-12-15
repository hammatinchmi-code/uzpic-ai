const SITE_ORIGIN = "https://hammatinchmi-code.github.io";

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    }
  });
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
    throw new Error("messages must contain 1–12 items");
  }
  return messages.map((m) => {
    if (!m || !["system", "user", "assistant"].includes(m.role) || typeof m.content !== "string") {
      throw new Error("Invalid chat message");
    }
    return { role: m.role, content: m.content.slice(0, 12000) };
  });
}

async function groq(messages, env) {
  if (!env.GROQ_API_KEY) throw new Error("Groq key not configured");
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + env.GROQ_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages,
      temperature: 0.5,
      max_completion_tokens: 1000
    }),
    signal: AbortSignal.timeout(45000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || "Groq HTTP " + response.status);
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("Groq returned an empty answer");
  return { text: text.trim(), provider: "groq", model: data.model || env.GROQ_MODEL || "openai/gpt-oss-120b" };
}

async function gemini(messages, env) {
  if (!env.GEMINI_API_KEY) throw new Error("Gemini key not configured");
  const system = messages.filter(m => m.role === "system").map(m => m.content).join("\n");
  const contents = messages.filter(m => m.role !== "system").map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(env.GEMINI_MODEL || "gemini-2.5-flash") + ":generateContent?key=" +
    encodeURIComponent(env.GEMINI_API_KEY), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 1000 }
    }),
    signal: AbortSignal.timeout(45000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || "Gemini HTTP " + response.status);
  const text = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
  if (!text.trim()) throw new Error("Gemini returned an empty answer");
  return { text: text.trim(), provider: "gemini", model: env.GEMINI_MODEL || "gemini-2.5-flash" };
}

async function kilo(messages) {
  const response = await fetch("https://ai-gateway.kilo.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ model: "kilo-auto/free", messages, temperature: 0.5, max_tokens: 1000 }),
    signal: AbortSignal.timeout(45000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || "Kilo HTTP " + response.status);
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("Kilo returned an empty answer");
  return { text: text.trim(), provider: "kilo", model: data.model || "kilo-auto/free" };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = origin === SITE_ORIGIN;
    const corsOrigin = allowed ? origin : SITE_ORIGIN;
    if (request.method === "OPTIONS") {
      if (!allowed) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": corsOrigin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }});
    }
    if (!allowed) return json({ error: "Origin not allowed" }, 403, corsOrigin);
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/api/health") {
      return json({ ok: true, service: "UZPIC AI API", configured: {
        groq: Boolean(env.GROQ_API_KEY), gemini: Boolean(env.GEMINI_API_KEY), kiloFallback: true
      }}, 200, corsOrigin);
    }
    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return json({ error: "Not found" }, 404, corsOrigin);
    }
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 40000) return json({ error: "Request too large" }, 413, corsOrigin);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, corsOrigin); }
    let messages;
    try { messages = normalizeMessages(body.messages); } catch (e) {
      return json({ error: e.message }, 400, corsOrigin);
    }
    const errors = [];
    for (const provider of [groq, gemini, kilo]) {
      try {
        const result = await provider(messages, env);
        return json({ answer: result.text, provider: result.provider, model: result.model }, 200, corsOrigin);
      } catch (e) {
        errors.push(String(e.message || e).slice(0, 240));
      }
    }
    return json({ error: "Barcha AI xizmatlari hozir javob bermadi.", details: errors }, 503, corsOrigin);
  }
};
