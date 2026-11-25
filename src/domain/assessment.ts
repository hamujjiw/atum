import type { Question } from './content'

export type AssessmentSkill = 'listening' | 'reading' | 'sentences'
interface Answer {
  questionId: string
  correct: boolean
}

function skillOf(question: Question): AssessmentSkill {
  if (question.type === 'L02' || (question.type === 'L07' && question.audioText)) return 'listening'
  if (['L05', 'L06', 'L07', 'L09'].includes(question.type)) return 'sentences'
  return 'reading'
}

/** Count only the first answer to each tested question, never practice retries. */
export function assessmentEvidence(questions: Question[], answers: Answer[]) {
  const first = new Map<string, boolean>()
  for (const answer of answers) {
    if (!first.has(answer.questionId)) first.set(answer.questionId, answer.correct)
  }
  const tested = questions.filter((question) => first.has(question.id))
  const skills = (['listening', 'reading', 'sentences'] as const)
    .map((skill) => {
      const group = tested.filter((question) => skillOf(question) === skill)
      return {
        skill,
        correct: group.filter((question) => first.get(question.id)).length,
        total: group.length,
      }
    })
    .filter((group) => group.total > 0)
  return {
    skills,
    total: tested.length,
    correct: tested.filter((question) => first.get(question.id)).length,
    mistakes: tested.filter((question) => !first.get(question.id)),
  }
}
