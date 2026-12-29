import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { apiRequest } from '@/api/client'
import { useQuestionsStore } from '../questions'

vi.mock('@/api/client')

// A promise the test resolves when it wants, to control the order of answers.
function deferred() {
  let resolve
  const promise = new Promise((done) => (resolve = done))
  return { promise, resolve }
}

describe('questions store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.mocked(apiRequest).mockReset()
  })

  it('fills questions with the filtered list from the API', async () => {
    const fakeQuestions = [{ id: 'q1', title: 'Cum rezolv?' }]
    vi.mocked(apiRequest).mockResolvedValue(fakeQuestions)

    const store = useQuestionsStore()
    await store.fetchQuestions({ subject: 's1', status: 'open' })

    expect(apiRequest).toHaveBeenCalledWith('/questions?subject=s1&status=open')
    expect(store.questions).toEqual(fakeQuestions)
    expect(store.loading).toBe(false)
  })

  it('keeps the latest result when an older request answers last', async () => {
    const first = deferred()
    const second = deferred()
    vi.mocked(apiRequest).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)

    const store = useQuestionsStore()
    const firstCall = store.fetchQuestions({ status: 'open' })
    const secondCall = store.fetchQuestions({ status: 'answered' })

    second.resolve([{ id: 'answered' }])
    await secondCall
    first.resolve([{ id: 'open' }])
    await firstCall

    expect(store.questions).toEqual([{ id: 'answered' }])
    expect(store.loading).toBe(false)
  })
})
