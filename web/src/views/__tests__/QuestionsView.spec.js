import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import { apiRequest } from '@/api/client'
import QuestionsView from '../QuestionsView.vue'

vi.mock('@/api/client')

function findButton(wrapper, text) {
  return wrapper.findAll('button').find((button) => button.text() === text)
}

describe('QuestionsView', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('loads the answered questions when "Rezolvate" is clicked', async () => {
    vi.mocked(apiRequest).mockResolvedValue([])

    const wrapper = mount(QuestionsView, { global: { plugins: [createVuetify(), createPinia()] } })
    await flushPromises()
    expect(apiRequest).toHaveBeenCalledWith('/questions')

    await findButton(wrapper, 'Rezolvate').trigger('click')
    await flushPromises()
    expect(apiRequest).toHaveBeenLastCalledWith('/questions?status=answered')
  })
})
