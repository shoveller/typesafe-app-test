import { choice, TypeSafeClient } from '@typesafe-ai/sdk'

export const getAnswers = async (recipe: { ingredients: string[], method: string }, apiKey: string) => {
  try {
    const jev = new TypeSafeClient({ apiKey, timeout: 30_000 });
    const { answers } = await jev.systemOne({
      state: {
        ingredients: recipe.ingredients,
        method: recipe.method,
      },
      questions: {
        category: choice("이 레시피의 재료와 조리 방법을 기준으로, 어떤 식사 분류에 해당하나요?", {
          BREAKFAST: "달걀 요리, 팬케이크, 죽, 토스트 등 아침에 먹는 식사.",
          LUNCH: "샌드위치, 랩, 샐러드, 수프 등 한낮에 먹는 비교적 가벼운 식사.",
          SUPPER: "로스트, 스튜, 카레 등 든든한 조리 요리를 중심으로 하는 저녁 식사.",
          DESSERT: "케이크, 푸딩, 크럼블 등 식사 후에 먹는 달콤한 음식.",
        })
      }
    })

    return {
      ok: true,
      category: answers.category.choice,
      confidence: answers.category.confidence
    }
  } catch {
    return {
      ok: false,
      error: 'AI 분류 요청에 실패했습니다. 잠시 후 다시 눌러 주세요.'
    }
  }
}
