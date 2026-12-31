import { mount } from '@vue/test-utils'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'
import SartAnalytics from '@/ux/UserTest/components/UnmoderatedTestAnalytics/SartAnalytics.vue'

jest.mock('vuex', () => ({ useStore: jest.fn() }))
jest.mock('vue-i18n', () => ({ useI18n: jest.fn() }))

const ratings = (score) => ({
  instability: score,
  complexity: score,
  variability: score,
  arousal: score,
  concentration: score,
  division: score,
  spareCapacity: score,
  informationQuantity: score,
  informationQuality: score,
  familiarity: score,
})

const twoSartTasks = [
  { id: 'monitor', taskName: 'Monitor navigation', taskType: 'sart' },
  { id: 'alert', taskName: 'Handle an alert', taskType: 'sart' },
]

const mountWithTasks = (userTasks = twoSartTasks) => {
  useStore.mockReturnValue({
    getters: {
      test: { testStructure: { userTasks } },
      visibleUserAnswers: {
        participant: {
          fullName: 'Participant One',
          tasks: {
            0: { taskId: 'monitor', sartAnswers: ratings(1) },
            1: { taskId: 'alert', sartAnswers: ratings(7) },
          },
        },
      },
    },
  })
  useI18n.mockReturnValue({ t: (key) => key })

  return mount(SartAnalytics, {
    global: { mocks: { $t: (key) => key } },
  })
}

describe('SartAnalytics with several SART tasks', () => {
  it('shows a selector and the first task results initially', () => {
    const wrapper = mountWithTasks()

    expect(wrapper.find('[data-testid="sart-task-selector"]').exists()).toBe(true)
    expect(wrapper.vm.taskOptions).toEqual([
      { title: 'Monitor navigation', value: 0 },
      { title: 'Handle an alert', value: 1 },
    ])
    expect(wrapper.vm.analytics.averageSAScore).toBe(4)
    expect(wrapper.vm.analytics.totalRespondents).toBe(1)
    expect(wrapper.vm.analytics.responses[0].taskName).toBe('Monitor navigation')
  })

  it('updates all results when the selected task changes', async () => {
    const wrapper = mountWithTasks()

    wrapper.vm.selectedTaskIndex = 1
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.analytics.averageSAScore).toBe(28)
    expect(wrapper.vm.analytics.averageDemand).toBe(21)
    expect(wrapper.vm.analytics.totalRespondents).toBe(1)
    expect(wrapper.vm.analytics.responses[0].taskName).toBe('Handle an alert')
  })

  it('closes participant details when the selected task changes', async () => {
    const wrapper = mountWithTasks()
    wrapper.vm.openDetailsModal(wrapper.vm.analytics.responses[0])

    wrapper.vm.selectedTaskIndex = 1
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.detailsModal).toBe(false)
    expect(wrapper.vm.selectedResponse).toBeNull()
  })

  it('hides the selector for a study with one SART task', () => {
    const wrapper = mountWithTasks([
      twoSartTasks[0],
      { id: 'alert', taskName: 'Handle an alert', taskType: 'text-area' },
    ])

    expect(wrapper.find('[data-testid="sart-task-selector"]').exists()).toBe(false)
    expect(wrapper.vm.analytics.averageSAScore).toBe(4)
  })
})
