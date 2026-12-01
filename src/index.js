// Cloudflare Workers 엔트리 포인트 (정적 화면 + D1 /api/prompts API)
// Workers 설정 -> 바인딩에서 D1 변수 이름을 반드시 `DB`로 연결해 주세요.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/prompts") {
      if (!env.DB) {
        return Response.json(
          { error: "D1 바인딩(DB)이 연결되지 않았습니다. 설정 -> 바인딩에서 DB를 추가해 주세요." },
          { status: 500 }
        );
      }

      if (request.method === "GET") {
        try {
          const { results } = await env.DB.prepare(
            "SELECT id, title, prompt_text, created_at FROM saved_prompts ORDER BY id DESC LIMIT 50"
          ).all();
          return Response.json({ items: results || [] });
        } catch (err) {
          return Response.json({ error: err.message }, { status: 500 });
        }
      }

      if (request.method === "POST") {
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

      if (request.method === "DELETE") {
        try {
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

      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    // 그 외 요청은 public/index.html 등 정적 파일로 응답
    return env.ASSETS.fetch(request);
  }
};
