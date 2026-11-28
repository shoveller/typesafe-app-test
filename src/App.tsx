import { useState } from 'react'

const recipes = Object.entries(
  import.meta.glob<string>('../public/recipes/*.txt', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
).sort(([a], [b]) => a.localeCompare(b))

const categories: Record<string, string> = {
  BREAKFAST: '아침',
  LUNCH: '점심',
  SUPPER: '저녁',
  DESSERT: '디저트',
}

function App() {
  const [results, setResults] = useState<Record<string, { loading: boolean; text: string }>>({})

  async function categorise(path: string, recipe: string) {
    setResults((previous) => ({ ...previous, [path]: { loading: true, text: '분류 중…' } }))

    try {
      const ingredients = recipe.split('재료\n')[1]?.split('\n조리 순서')[0]
        .split('\n').filter((line) => line.startsWith('- ')).map((line) => line.slice(2)) ?? []
      const method = recipe.split('조리 순서\n')[1]?.split('\n요리 팁:')[0].trim() ?? ''
      const response = await fetch('/api/categorise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients, method }),
      })
      const data = await response.json() as {
        ok: boolean
        category?: string
        confidence?: number
        error?: string
      }

      if (!response.ok || !data.ok) {
        throw new Error(data.error || '분류하지 못했습니다. 다시 눌러 주세요.')
      }
      if (!data.category || !Object.hasOwn(categories, data.category)
        || typeof data.confidence !== 'number' || !Number.isFinite(data.confidence)) {
        throw new Error('분류 응답 형식이 올바르지 않습니다.')
      }

      const text = `${categories[data.category]} · 신뢰도 ${Math.round(data.confidence * 100)}%`
      setResults((previous) => ({ ...previous, [path]: { loading: false, text } }))
    } catch (error) {
      const text = error instanceof Error ? error.message : '요청에 실패했습니다. 다시 눌러 주세요.'
      setResults((previous) => ({ ...previous, [path]: { loading: false, text } }))
    }
  }

  return (
    <main style={{ maxWidth: 960, margin: '40px auto', padding: '0 16px', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: 24 }}>레시피 {recipes.length}개</h1>
      <p style={{ color: '#666' }}>레시피를 누르면 AI가 식사 종류를 분류합니다.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        {recipes.map(([path, recipe]) => {
          const title = recipe.match(/^음식명: (.+)/)?.[1] ?? path
          const result = results[path]

          return (
            <button
              key={path}
              type="button"
              disabled={result?.loading}
              aria-busy={result?.loading ?? false}
              onClick={() => categorise(path, recipe)}
              style={{
                padding: 20, border: '1px solid #ddd', borderRadius: 8,
                background: '#fff', color: '#222', textAlign: 'left', font: 'inherit',
                cursor: result?.loading ? 'wait' : 'pointer',
              }}
            >
              <strong>{title}</strong>
              <span aria-live="polite" style={{ display: 'block', marginTop: 10, color: '#666', fontSize: 14 }}>
                {result?.text ?? '클릭하여 분류'}
              </span>
            </button>
          )
        })}
      </div>
    </main>
  )
}

export default App
