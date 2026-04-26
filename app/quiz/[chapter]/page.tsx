"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Question, QuizResult } from "@/lib/types";
import QuizCard from "@/components/QuizCard";
import ProgressBar from "@/components/ProgressBar";
import ResultSummary from "@/components/ResultSummary";

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function QuizPage() {
  const params = useParams();
  const chapter = decodeURIComponent(params.chapter as string);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, { selected: number; is_correct: boolean }>>({});
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [isRetryMode, setIsRetryMode] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [chapter]);

  async function loadQuestions() {
    setLoading(true);
    let query = supabase.from("questions").select("*");

    if (chapter !== "all") {
      query = query.eq("chapter", chapter);
    }

    const { data } = await query;
    if (data) {
      setQuestions(shuffle(data));
    }
    setLoading(false);
  }

  function handleSelect(index: number) {
    if (selectedAnswer !== null) return;

    const q = questions[currentIndex];
    const is_correct = index === q.answer;

    setSelectedAnswer(index);
    setShowExplanation(true);
    setAnswers((prev) => ({
      ...prev,
      [q.id]: { selected: index, is_correct },
    }));
  }

  function handleNext() {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  }

  function handleRetryWrong() {
    const wrongIds = new Set(
      Object.entries(answers)
        .filter(([, v]) => !v.is_correct)
        .map(([id]) => id)
    );
    const wrongQuestions = shuffle(questions.filter((q) => wrongIds.has(q.id)));
    setQuestions(wrongQuestions);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setAnswers({});
    setFinished(false);
    setIsRetryMode(true);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 text-slate-400">
        문제를 불러오는 중...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center py-32 text-slate-400">
        이 챕터에 문제가 없습니다.
      </div>
    );
  }

  const correctCount = Object.values(answers).filter((a) => a.is_correct).length;

  if (finished) {
    const wrongQuestions = questions.filter((q) => answers[q.id] && !answers[q.id].is_correct);
    const result: QuizResult = {
      total: questions.length,
      correct: correctCount,
      incorrect: questions.length - correctCount,
      wrongQuestions,
    };
    return (
      <ResultSummary
        result={result}
        chapter={chapter}
        onRetryWrong={handleRetryWrong}
      />
    );
  }

  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedAnswer !== null;

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="mb-2 text-sm text-slate-400">
        {chapter === "all" ? "전체 문제" : chapter}
        {isRetryMode && " — 오답 재도전"}
      </div>
      <ProgressBar
        current={currentIndex + 1}
        total={questions.length}
        correct={correctCount}
      />
      <QuizCard
        question={currentQuestion}
        selectedAnswer={selectedAnswer}
        showExplanation={showExplanation}
        onSelect={handleSelect}
      />
      {isAnswered && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            {currentIndex + 1 >= questions.length ? "결과 보기" : "다음 문제 →"}
          </button>
        </div>
      )}
    </div>
  );
}
