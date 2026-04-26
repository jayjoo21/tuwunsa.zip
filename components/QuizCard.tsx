"use client";

import { Question } from "@/lib/types";

interface QuizCardProps {
  question: Question;
  selectedAnswer: number | null;
  showExplanation: boolean;
  onSelect: (index: number) => void;
}

export default function QuizCard({
  question,
  selectedAnswer,
  showExplanation,
  onSelect,
}: QuizCardProps) {
  const isAnswered = selectedAnswer !== null;

  function getOptionStyle(index: number): string {
    const base =
      "w-full text-left px-5 py-4 rounded-xl border text-sm transition-all ";

    if (!isAnswered) {
      return base + "border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50 cursor-pointer";
    }

    if (index === question.answer) {
      return base + "border-green-400 bg-green-50 text-green-800 font-medium";
    }

    if (index === selectedAnswer) {
      return base + "border-red-400 bg-red-50 text-red-800";
    }

    return base + "border-slate-100 bg-slate-50 text-slate-400";
  }

  function getOptionIcon(index: number): string | null {
    if (!isAnswered) return null;
    if (index === question.answer) return "✓";
    if (index === selectedAnswer) return "✗";
    return null;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-medium bg-slate-100 text-slate-500 rounded-full px-3 py-1">
          {question.chapter}
        </span>
        <span className="text-xs text-slate-400">{question.topic}</span>
        <span className="ml-auto text-xs text-slate-300">
          {"★".repeat(question.difficulty)}{"☆".repeat(3 - question.difficulty)}
        </span>
      </div>

      <p className="text-base font-medium text-slate-800 mb-6 leading-relaxed">
        {question.question}
      </p>

      <div className="flex flex-col gap-3">
        {question.options.map((option, index) => {
          const icon = getOptionIcon(index);
          return (
            <button
              key={index}
              className={getOptionStyle(index)}
              onClick={() => !isAnswered && onSelect(index)}
              disabled={isAnswered}
            >
              <span className="flex items-start gap-3">
                {icon && (
                  <span className="flex-shrink-0 font-bold">
                    {icon}
                  </span>
                )}
                <span>{option}</span>
              </span>
            </button>
          );
        })}
      </div>

      {showExplanation && (
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-xs font-semibold text-amber-700 mb-1">해설</p>
          <p className="text-sm text-amber-900 leading-relaxed">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
