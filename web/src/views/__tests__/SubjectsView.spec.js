import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import { apiRequest } from '@/api/client'
import SubjectsView from '../SubjectsView.vue'

vi.mock('@/api/client')

function mountView() {
  return mount(SubjectsView, { global: { plugins: [createVuetify(), createPinia()] } })
}

function findButton(wrapper, text) {
  return wrapper.findAll('button').find((button) => button.text() === text)
}

describe('SubjectsView', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('loads the subjects of year II when "Anul II" is clicked', async () => {
    vi.mocked(apiRequest).mockResolvedValue([])

    const wrapper = mountView()
    await flushPromises()
    expect(apiRequest).toHaveBeenCalledWith('/subjects')

    await findButton(wrapper, 'Anul II').trigger('click')
    await flushPromises()
    expect(apiRequest).toHaveBeenLastCalledWith('/subjects?year=2')
  })

  it('shows the error and loads again on "Reîncearcă"', async () => {
    vi.mocked(apiRequest).mockRejectedValue(
      Object.assign(new Error('Serverul nu răspunde'), { status: 0 }),
    )

    const wrapper = mountView()
    await flushPromises()
    expect(wrapper.text()).toContain('Serverul nu răspunde')

    await findButton(wrapper, 'Reîncearcă').trigger('click')
    await flushPromises()
    expect(apiRequest).toHaveBeenCalledTimes(2)
  })
})
