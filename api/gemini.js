// Vercel serverless Gemini gateway for YOU AI Studio.
// Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables.
module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "Vercel environment variable GEMINI_API_KEY is missing" });

  const mode = req.body?.mode || "text";
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (mode === "tts") {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 12000) return res.status(400).json({ error: "Narration text required (maximum 12000 characters)" });
    try {
      const ttsModel = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";
      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(ttsModel) + ":generateContent?key=" + encodeURIComponent(apiKey), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } } } })
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) return res.status(upstream.status).json({ error: data.error?.message || "Gemini voice generation failed", status: upstream.status });
      const audio = data.candidates?.[0]?.content?.parts?.find(part => part.inlineData?.data)?.inlineData?.data;
      if (!audio) return res.status(502).json({ error: "Gemini TTS returned no audio data" });
      return res.status(200).json({ audio, model: ttsModel, mimeType: data.candidates?.[0]?.content?.parts?.find(part => part.inlineData?.data)?.inlineData?.mimeType || "audio/L16" });
    } catch (error) { return res.status(502).json({ error: error.message || "TTS request failed" }); }
  }
  if (!prompt || prompt.length > 24000) {
    return res.status(400).json({ error: "Prompt required (maximum 24000 characters)" });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  try {
    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(model) +
        ":generateContent?key=" +
        encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 2200 }
        })
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data.error?.message || "Gemini request failed",
        status: upstream.status
      });
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!text) return res.status(502).json({ error: "Gemini returned no text" });
    return res.status(200).json({ text, model });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Gateway request failed" });
  }
};
