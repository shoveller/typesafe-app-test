import { getAnswers } from './getAnswers.ts'


export default {
  async fetch(request, env: Env & { TYPESAFE_API_KEY?: string }) {
    const url = new URL(request.url);

    if (url.pathname === "/api/categorise") {
      if (request.method !== 'POST') {
        return Response.json({ ok: false, error: 'POST 요청만 허용합니다.' }, {
          status: 405, headers: { Allow: 'POST' },
        });
      }

      let recipe: unknown;
      try {
        recipe = await request.json();
      } catch {
        return Response.json({ ok: false, error: '올바른 JSON을 보내 주세요.' }, { status: 400 });
      }

      if (!recipe || typeof recipe !== 'object'
        || !('ingredients' in recipe) || !Array.isArray(recipe.ingredients)
        || recipe.ingredients.length === 0 || recipe.ingredients.length > 100
        || !recipe.ingredients.every((item): item is string => typeof item === 'string' && item.length <= 1000)
        || !('method' in recipe) || typeof recipe.method !== 'string'
        || !recipe.method.trim() || recipe.method.length > 15000) {
        return Response.json({ ok: false, error: '재료 목록과 조리 방법을 확인해 주세요.' }, { status: 400 });
      }

      if (!env.TYPESAFE_API_KEY) {
        return Response.json({ ok: false, error: 'Worker에 TYPESAFE_API_KEY를 설정해 주세요.' }, { status: 503 });
      }

      const result = await getAnswers({
        ingredients: recipe.ingredients,
        method: recipe.method,
      }, env.TYPESAFE_API_KEY);
      return Response.json(result, { status: result.ok ? 200 : 502 });
    }
		return new Response(null, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
