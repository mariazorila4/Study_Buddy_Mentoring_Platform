import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import { apiRequest } from '@/api/client'
import HomeView from '../HomeView.vue'

vi.mock('@/api/client')

function mountView() {
  return mount(HomeView, { global: { plugins: [createVuetify()] } })
}

describe('HomeView', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('shows "API disponibil" when the API answers', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ status: 'ok' })

    const wrapper = mountView()
    await flushPromises()

    expect(apiRequest).toHaveBeenCalledWith('/health')
    expect(wrapper.text()).toContain('API disponibil')
  })

  it('shows "API indisponibil" on error and checks again on "Reîncearcă"', async () => {
    vi.mocked(apiRequest).mockRejectedValue(Object.assign(new Error('Serverul nu răspunde'), { status: 0 }))

    const wrapper = mountView()
    await flushPromises()
    expect(wrapper.text()).toContain('API indisponibil')

    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(apiRequest).toHaveBeenCalledTimes(2)
  })
})
