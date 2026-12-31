import {
  getTaskAnswerForDefinition,
  getTaskDefinitionsOfType,
} from './taskDefinitions'

export function getSARTTaskDefinitions(userTasks) {
  return getTaskDefinitionsOfType(userTasks, 'sart')
}

export function resolveSARTTaskIndex(taskDefinitions, selectedTaskIndex) {
  if (taskDefinitions.some(({ index }) => index === selectedTaskIndex)) {
    return selectedTaskIndex
  }
  return taskDefinitions[0]?.index ?? null
}

const hasSARTAnswers = (taskAnswer) =>
  taskAnswer?.sartAnswers &&
  typeof taskAnswer.sartAnswers === 'object' &&
  !Array.isArray(taskAnswer.sartAnswers) &&
  Object.keys(taskAnswer.sartAnswers).length > 0

/** Returns responses for one SART task, matching older answers by position. */
export function getSARTResponses(answersByUser, taskDefinitions, taskIndex) {
  const answers = Object.values(answersByUser || {})

  if (!taskDefinitions.length) {
    return answers.flatMap((answer, index) =>
      Object.values(answer?.tasks || {})
        .filter(hasSARTAnswers)
        .map((taskAnswer) => ({
          ...taskAnswer,
          name: answer.fullName || `Participant ${index + 1}`,
        })),
    )
  }

  const definition = taskDefinitions.find(({ index }) => index === taskIndex)
  if (!definition) return []

  return answers.flatMap((answer, index) => {
    const taskAnswer = getTaskAnswerForDefinition(answer?.tasks, definition)
    if (!hasSARTAnswers(taskAnswer)) return []

    return [{
      ...taskAnswer,
      taskIndex: definition.index,
      taskName: definition.task.taskName || null,
      name: answer.fullName || `Participant ${index + 1}`,
    }]
  })
}
