import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import { createRouter, createMemoryHistory } from 'vue-router'
import { apiRequest } from '@/api/client'
import QuestionDetailView from '../QuestionDetailView.vue'

vi.mock('@/api/client')

async function mountView(id) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/intrebari/:id', component: QuestionDetailView }],
  })
  router.push(`/intrebari/${id}`)
  await router.isReady()
  const wrapper = mount(QuestionDetailView, {
    global: { plugins: [createVuetify(), createPinia(), router] },
  })
  await flushPromises()
  return wrapper
}

describe('QuestionDetailView', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('shows the answers in the API order and marks the accepted one', async () => {
    const mentor = { id: 'm1', displayName: 'Mihai Ion', role: 'mentor' }
    vi.mocked(apiRequest).mockResolvedValue({
      id: 'q1',
      title: 'Cum calculez integrala?',
      body: 'Nu înțeleg exercițiul 3.',
      subject: { id: 's1', name: 'Analiză' },
      anonymous: true,
      status: 'answered',
      acceptedAnswerId: 'a2',
      createdAt: '2026-12-01T10:00:00.000Z',
      answers: [
        {
          id: 'a2',
          body: 'Prin părți.',
          author: mentor,
          votes: 0,
          createdAt: '2026-12-02T10:00:00.000Z',
        },
        {
          id: 'a1',
          body: 'Prin substituție.',
          author: mentor,
          votes: 4,
          createdAt: '2026-12-02T09:00:00.000Z',
        },
      ],
    })

    const wrapper = await mountView('q1')

    expect(apiRequest).toHaveBeenCalledWith('/questions/q1')
    expect(wrapper.text()).toContain('Anonim')
    const answers = wrapper.findAll('.v-card')
    expect(answers).toHaveLength(2)
    expect(answers[0].text()).toContain('Prin părți.')
    expect(answers[0].text()).toContain('Acceptat')
    expect(answers[1].text()).toContain('Prin substituție.')
    expect(answers[1].text()).not.toContain('Acceptat')
  })

  it('shows "Întrebarea nu există" for a missing question', async () => {
    vi.mocked(apiRequest).mockRejectedValue(
      Object.assign(new Error('Question not found'), { status: 404 }),
    )

    const wrapper = await mountView('missing')

    expect(wrapper.text()).toContain('Întrebarea nu există')
  })
})
