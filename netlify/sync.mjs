import { getStore } from "@netlify/blobs";

export default async (req) => {
  try {
    const url = new URL(req.url);
    const syncKey = (url.searchParams.get("key") || "").trim().toLowerCase();

    if (!syncKey || syncKey.length < 4) {
      return Response.json(
        { error: "Please provide a valid Sync Key (at least 4 characters)." },
        { status: 400 }
      );
    }

    // Sanitize key to safe alphanumeric/hyphen/underscore characters
    const safeKey = syncKey.replace(/[^a-z0-9_-]/g, "_");
    const store = getStore("music-league-sync");

    if (req.method === "GET") {
      const data = await store.get(safeKey, { type: "json" });
      if (!data) {
        return Response.json({ found: false, store: null });
      }
      return Response.json({ found: true, store: data });
    }

    if (req.method === "POST") {
      const body = await req.json();
      if (!body || !body.store || !body.store.current || !body.store.archive) {
        return Response.json({ error: "Invalid season store payload." }, { status: 400 });
      }

      const payloadToSave = {
        ...body.store,
        updatedAt: new Date().toISOString()
      };

      await store.setJSON(safeKey, payloadToSave);
      return Response.json({ ok: true, updatedAt: payloadToSave.updatedAt });
    }

    return new Response("Method Not Allowed", { status: 405 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
