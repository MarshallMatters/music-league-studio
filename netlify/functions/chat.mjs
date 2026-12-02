export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { model = "gemini-3-flash-preview", messages = [], leagueContext = {} } = await req.json();

    const systemPrompt = `You are a conversational, insightful Music League strategy partner.
Engage in natural back-and-forth brainstorming with the user—helping them explore artists, weigh risk vs. reward, and calibrate "just enough spice" for their league.
Use the compact leagueContext (voter archetypes, round averages, cover penalties, and current round theme) to back up your ideas with specific voter names and point targets.
League Context: ${JSON.stringify(leagueContext)}`;

    // Route to Google Gemini API
    if (model.startsWith("gemini")) {
      const apiKey = process.env.GEMINI_API_KEY;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
        }),
      });
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from Gemini.";
      return Response.json({ reply });
    }

    // Route to Anthropic Claude API
    if (model.startsWith("claude")) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system: systemPrompt,
          messages,
        }),
      });
      const data = await res.json();
      const reply = data?.content?.[0]?.text || "No response from Claude.";
      return Response.json({ reply });
    }

    // Route to OpenAI-compatible API
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content || "No response from OpenAI.";
    return Response.json({ reply });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
