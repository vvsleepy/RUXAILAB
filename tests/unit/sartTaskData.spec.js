import {
  getSARTResponses,
  getSARTTaskDefinitions,
  resolveSARTTaskIndex,
} from '@/ux/UserTest/utils/sartTaskData'
import { getSARTData } from '@/ux/UserTest/utils/sartData'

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

describe('SART results per task', () => {
  const userTasks = [
    { id: 'monitor', taskName: 'Monitor navigation', taskType: 'sart' },
    { id: 'notes', taskName: 'Notes', taskType: 'text-area' },
    { id: 'alert', taskName: 'Handle an alert', taskType: 'sart' },
  ]
  const answers = {
    ana: {
      fullName: 'Ana',
      tasks: {
        0: { taskId: 'monitor', sartAnswers: ratings(1) },
        2: { taskId: 'alert', sartAnswers: ratings(7) },
      },
    },
    ben: {
      fullName: 'Ben',
      tasks: {
        0: { sartAnswers: ratings(2) },
        2: { sartAnswers: ratings(6) },
      },
    },
    chen: {
      fullName: 'Chen',
      tasks: {
        0: { sartAnswers: {} },
        2: { sartAnswers: ratings(5) },
      },
    },
  }

  it('lists only SART tasks at their study positions', () => {
    expect(getSARTTaskDefinitions(userTasks)).toEqual([
      { task: userTasks[0], index: 0, id: 'monitor' },
      { task: userTasks[2], index: 2, id: 'alert' },
    ])
  })

  it('keeps scores and respondents separate for each task', () => {
    const definitions = getSARTTaskDefinitions(userTasks)
    const monitor = getSARTData(getSARTResponses(answers, definitions, 0))
    const alert = getSARTData(getSARTResponses(answers, definitions, 2))

    expect(monitor.averageSAScore).toBe(6)
    expect(monitor.totalRespondents).toBe(2)
    expect(monitor.responses.map(({ name, taskName }) => [name, taskName])).toEqual([
      ['Ana', 'Monitor navigation'],
      ['Ben', 'Monitor navigation'],
    ])
    expect(alert.averageSAScore).toBe(24)
    expect(alert.totalRespondents).toBe(3)
    expect(alert.responses.every(({ taskName }) => taskName === 'Handle an alert')).toBe(true)
  })

  it('matches stable task IDs and older position-based answers', () => {
    const definitions = getSARTTaskDefinitions(userTasks)
    const movedAnswer = {
      user: {
        fullName: 'Moved',
        tasks: { unrelatedKey: { taskId: 'alert', sartAnswers: ratings(7) } },
      },
    }

    expect(getSARTResponses(movedAnswer, definitions, 2)).toMatchObject([
      { name: 'Moved', taskIndex: 2, taskName: 'Handle an alert' },
    ])
    expect(getSARTResponses(answers, definitions, 2).map(({ name }) => name)).toEqual([
      'Ana',
      'Ben',
      'Chen',
    ])
  })

  it('defaults to the first SART task if the selection is unavailable', () => {
    const definitions = getSARTTaskDefinitions(userTasks)

    expect(resolveSARTTaskIndex(definitions, null)).toBe(0)
    expect(resolveSARTTaskIndex(definitions, 2)).toBe(2)
    expect(resolveSARTTaskIndex(definitions, 1)).toBe(0)
    expect(resolveSARTTaskIndex([], 2)).toBeNull()
    expect(getSARTResponses(answers, definitions, 1)).toEqual([])
  })

  it('retains legacy responses when task definitions are unavailable', () => {
    expect(getSARTResponses(answers, [], null)).toHaveLength(5)
  })
})
