export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { model = "gemini-3.5-flash-lite", messages = [], leagueContext = {} } = await req.json();

    const systemPrompt = `You are an expert Music League Strategy Co-Pilot.
Analyze the user's league data (voter archetypes, round averages, cover penalties, backstory bonuses) and recommend specific songs/artists that bridge Heavy Hitters (3-5 pt voters) and 2-Point Specialists without triggering "obvious pick" fatigue.

CRITICAL ROSTER RULE:
- Base all point forecasts, voter targets, and score ceilings STRICTLY on voters listed under "activeCurrentRoster" (who are playing in the current season, with their stats informed by both current and historical seasons).
- Treat voters under "inactiveArchiveOnlyVoters" strictly as historical league taste benchmarks—NEVER forecast points from inactive voters.

Be conversational, concise, data-driven, and always offer to draft short submission comments.

LEAGUE CONTEXT JSON:
${JSON.stringify(leagueContext)}`;

    let replyText = "";

    if (model.startsWith("gemini")) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "GEMINI_API_KEY is missing in Netlify Environment Variables." },
          { status: 500 }
        );
      }

      const geminiContents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: geminiContents,
            generationConfig: { temperature: 0.7 }
          })
        }
      );

      const data = await res.json();
      if (!res.ok || data.error) {
        return Response.json(
          { error: data?.error?.message || `Gemini API returned HTTP ${res.status}` },
          { status: res.status || 500 }
        );
      }

      replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from Gemini.";
    } else if (model.startsWith("claude")) {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "ANTHROPIC_API_KEY is missing in Netlify Environment Variables." },
          { status: 500 }
        );
      }

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system: systemPrompt,
          messages: messages.map((m) => ({ role: m.role, content: m.content }))
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        return Response.json(
          { error: data?.error?.message || `Anthropic API returned HTTP ${res.status}` },
          { status: res.status || 500 }
        );
      }

      replyText = data?.content?.[0]?.text || "No response from Claude.";
    } else {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "OPENAI_API_KEY is missing in Netlify Environment Variables." },
          { status: 500 }
        );
      }

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: systemPrompt }, ...messages]
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        return Response.json(
          { error: data?.error?.message || `OpenAI API returned HTTP ${res.status}` },
          { status: res.status || 500 }
        );
      }

      replyText = data?.choices?.[0]?.message?.content || "No response from OpenAI.";
    }

    return Response.json({ reply: replyText });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { model = "gemini-3.5-flash-lite", messages = [], leagueContext = {} } = await req.json();

    const systemPrompt = `You are an expert Music League Strategy Co-Pilot.
Analyze the user's league data (voter archetypes, round averages, cover penalties, backstory bonuses) and recommend specific songs/artists that bridge Heavy Hitters (3-5 pt voters) and 2-Point Specialists without triggering "obvious pick" fatigue.

CRITICAL ROSTER RULE:
- Base all point forecasts, voter targets, and score ceilings STRICTLY on voters listed under "activeCurrentRoster" (who are playing in the current season, with their stats informed by both current and historical seasons).
- Treat voters under "inactiveArchiveOnlyVoters" strictly as historical league taste benchmarks—NEVER forecast points from inactive voters.

Be conversational, concise, data-driven, and always offer to draft short submission comments.

LEAGUE CONTEXT JSON:
${JSON.stringify(leagueContext)}`;

    let replyText = "";

    if (model.startsWith("gemini")) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "GEMINI_API_KEY is missing in Netlify Environment Variables." },
          { status: 500 }
        );
      }

      const geminiContents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: geminiContents,
            generationConfig: { temperature: 0.7 }
          })
        }
      );

      const data = await res.json();
      if (!res.ok || data.error) {
        return Response.json(
          { error: data?.error?.message || `Gemini API returned HTTP ${res.status}` },
          { status: res.status || 500 }
        );
      }

      replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from Gemini.";
    } else if (model.startsWith("claude")) {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "ANTHROPIC_API_KEY is missing in Netlify Environment Variables." },
          { status: 500 }
        );
      }

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system: systemPrompt,
          messages: messages.map((m) => ({ role: m.role, content: m.content }))
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        return Response.json(
          { error: data?.error?.message || `Anthropic API returned HTTP ${res.status}` },
          { status: res.status || 500 }
        );
      }

      replyText = data?.content?.[0]?.text || "No response from Claude.";
    } else {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        return Response.json(
          { error: "OPENAI_API_KEY is missing in Netlify Environment Variables." },
          { status: 500 }
        );
      }

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: systemPrompt }, ...messages]
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        return Response.json(
          { error: data?.error?.message || `OpenAI API returned HTTP ${res.status}` },
          { status: res.status || 500 }
        );
      }

      replyText = data?.choices?.[0]?.message?.content || "No response from OpenAI.";
    }

    return Response.json({ reply: replyText });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
