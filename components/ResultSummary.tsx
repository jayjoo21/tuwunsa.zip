"use client";

import Link from "next/link";
import { QuizResult } from "@/lib/types";

interface ResultSummaryProps {
  result: QuizResult;
  chapter: string;
  onRetryWrong: () => void;
}

export default function ResultSummary({ result, chapter, onRetryWrong }: ResultSummaryProps) {
  const pct = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;

  const grade =
    pct >= 90 ? { label: "우수", color: "text-green-600", bg: "bg-green-50 border-green-200" } :
    pct >= 70 ? { label: "양호", color: "text-blue-600", bg: "bg-blue-50 border-blue-200" } :
    pct >= 50 ? { label: "보통", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" } :
                { label: "미흡", color: "text-red-600", bg: "bg-red-50 border-red-200" };

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-1">퀴즈 완료!</h2>
        <p className="text-slate-500 text-sm">{chapter} 챕터</p>
      </div>

      <div className={`border rounded-2xl p-8 mb-6 text-center ${grade.bg}`}>
        <p className={`text-5xl font-bold mb-2 ${grade.color}`}>{pct}%</p>
        <p className={`text-lg font-semibold ${grade.color}`}>{grade.label}</p>
        <p className="text-slate-500 text-sm mt-2">
          {result.total}문제 중 {result.correct}개 정답
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{result.correct}</p>
          <p className="text-sm text-green-700">정답</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-red-600">{result.incorrect}</p>
          <p className="text-sm text-red-700">오답</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {result.incorrect > 0 && (
          <button
            onClick={onRetryWrong}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            오답만 다시 풀기 ({result.incorrect}문제)
          </button>
        )}
        <Link
          href={`/quiz/${encodeURIComponent(chapter)}`}
          className="w-full py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors text-center"
        >
          처음부터 다시 풀기
        </Link>
        <Link
          href="/"
          className="w-full py-3 text-slate-400 rounded-xl font-medium hover:text-slate-600 transition-colors text-center"
        >
          챕터 선택으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
