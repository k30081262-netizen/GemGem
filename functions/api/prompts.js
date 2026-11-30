// Cloudflare Pages Function: /api/prompts
// D1 바인딩 변수 이름은 반드시 `DB`로 설정해 주세요.

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, title, prompt_text, created_at FROM saved_prompts ORDER BY id DESC LIMIT 50"
    ).all();
    return Response.json({ items: results || [] });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const promptText = String(body.prompt_text || "").trim();
    if (!title || !promptText) {
      return Response.json({ error: "title and prompt_text are required" }, { status: 400 });
    }
    const result = await env.DB.prepare(
      "INSERT INTO saved_prompts (title, prompt_text) VALUES (?, ?)"
    ).bind(title, promptText).run();
    return Response.json({ ok: true, meta: result.meta }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function onRequestDelete({ request, env }) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return Response.json({ error: "id is required" }, { status: 400 });
    }
    await env.DB.prepare("DELETE FROM saved_prompts WHERE id = ?").bind(id).run();
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
