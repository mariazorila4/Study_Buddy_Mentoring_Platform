import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import { createRouter, createMemoryHistory } from 'vue-router'
import QuestionList from '../QuestionList.vue'
import QuestionCard from '../QuestionCard.vue'

// The cards are links, so they need a router; the question route is added in the views step.
function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/intrebari/:id', component: { template: '<div />' } }],
  })
}

describe('QuestionList', () => {
  it('shows one card per question and "Anonim" for an anonymous one', () => {
    const questions = [
      {
        id: 'q1',
        title: 'Cum calculez integrala?',
        subject: { id: 's1', name: 'Analiză' },
        author: { id: 'u1', displayName: 'Ana Pop' },
        anonymous: false,
        status: 'answered',
        stats: { answers: 2 },
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'q2',
        title: 'Ce intră la examen?',
        subject: { id: 's2', name: 'Algebră' },
        anonymous: true,
        status: 'open',
        createdAt: '2026-12-02T10:00:00.000Z',
      },
    ]

    const wrapper = mount(QuestionList, {
      props: { questions },
      global: { plugins: [createVuetify(), createTestRouter()] },
    })

    const cards = wrapper.findAllComponents(QuestionCard)
    expect(cards).toHaveLength(2)
    expect(cards[0].text()).toContain('Ana Pop')
    expect(cards[0].text()).toContain('Rezolvată')
    expect(cards[1].text()).toContain('Anonim')
    expect(cards[1].text()).toContain('0 răspunsuri')
  })
})
