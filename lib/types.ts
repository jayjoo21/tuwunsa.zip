export interface Question {
  id: string
  chapter: string
  topic: string
  question: string
  options: string[]
  answer: number
  explanation: string
  difficulty: 1 | 2 | 3
  created_at: string
}

export interface UserProgress {
  id: string
  user_id: string
  question_id: string
  is_correct: boolean
  attempted_at: string
}

export interface QuizState {
  questions: Question[]
  currentIndex: number
  selectedAnswer: number | null
  showExplanation: boolean
  answers: Record<string, { selected: number; is_correct: boolean }>
}

export interface QuizResult {
  total: number
  correct: number
  incorrect: number
  wrongQuestions: Question[]
}
