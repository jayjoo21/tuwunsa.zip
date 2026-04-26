"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Question } from "@/lib/types";

type PreviewQuestion = Omit<Question, "id" | "created_at">;

function parseInput(raw: string): PreviewQuestion[] {
  const parsed = JSON.parse(raw.trim());
  const items: PreviewQuestion[] = Array.isArray(parsed) ? parsed : [parsed];

  return items.map((item) => {
    if (!item.chapter || !item.question || !Array.isArray(item.options) || item.answer === undefined) {
      throw new Error("필수 필드 누락: chapter, question, options, answer");
    }
    return {
      chapter: String(item.chapter),
      topic: String(item.topic ?? ""),
      question: String(item.question),
      options: item.options.map(String),
      answer: Number(item.answer),
      explanation: String(item.explanation ?? ""),
      difficulty: Number(item.difficulty ?? 1) as 1 | 2 | 3,
    };
  });
}

export default function AdminPage() {
  const [rawJson, setRawJson] = useState("");
  const [preview, setPreview] = useState<PreviewQuestion[] | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<{ success: number; error?: string } | null>(null);

  function handleParse() {
    setParseError(null);
    setPreview(null);
    setSaveResult(null);
    try {
      const items = parseInput(rawJson);
      setPreview(items);
    } catch (e) {
      setParseError(e instanceof Error ? e.message : "JSON 파싱 오류");
    }
  }

  async function handleSave() {
    if (!preview) return;
    setSaving(true);
    setSaveResult(null);

    const { error } = await supabase.from("questions").insert(preview);

    if (error) {
      setSaveResult({ success: 0, error: error.message });
    } else {
      setSaveResult({ success: preview.length });
      setRawJson("");
      setPreview(null);
    }
    setSaving(false);
  }

  function updatePreviewField(
    idx: number,
    field: keyof PreviewQuestion,
    value: string | number | string[]
  ) {
    if (!preview) return;
    const updated = [...preview];
    (updated[idx] as Record<string, unknown>)[field] = value;
    setPreview(updated);
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">문제 관리</h1>
        <p className="text-sm text-slate-400">JSON을 붙여넣어 문제를 추가합니다.</p>
      </div>

      {/* AI 추출 placeholder */}
      <div className="mb-6 p-4 bg-slate-100 border border-slate-200 rounded-xl flex items-center gap-3">
        <span className="text-slate-400 text-sm flex-1">
          이미지에서 문제를 자동 추출하려면 AI 연동이 필요합니다.
        </span>
        <button
          disabled
          className="px-4 py-2 bg-slate-200 text-slate-400 rounded-lg text-sm font-medium cursor-not-allowed"
          title="추후 Claude API 연동 예정"
        >
          AI로 이미지에서 추출하기 (준비 중)
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          문제 JSON 붙여넣기
        </label>
        <textarea
          className="w-full h-56 font-mono text-xs border border-slate-200 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder={`단건:\n{\n  "chapter": "7장",\n  "topic": "성과평가",\n  "question": "문제 텍스트",\n  "options": ["① ...", "② ...", "③ ...", "④ ..."],\n  "answer": 0,\n  "explanation": "해설",\n  "difficulty": 2\n}`}
          value={rawJson}
          onChange={(e) => {
            setRawJson(e.target.value);
            setParseError(null);
            setPreview(null);
          }}
        />
        {parseError && (
          <p className="mt-2 text-sm text-red-600">{parseError}</p>
        )}
        <button
          onClick={handleParse}
          disabled={!rawJson.trim()}
          className="mt-4 px-6 py-2 bg-slate-800 text-white rounded-lg text-sm font-semibold hover:bg-slate-700 disabled:opacity-40 transition-colors"
        >
          미리보기
        </button>
      </div>

      {preview && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-700">
              미리보기 ({preview.length}문제)
            </h2>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? "저장 중..." : "Supabase에 저장"}
            </button>
          </div>

          <div className="flex flex-col gap-6">
            {preview.map((q, idx) => (
              <div key={idx} className="border border-slate-100 rounded-xl p-4 bg-slate-50">
                <div className="flex gap-3 mb-3">
                  <input
                    className="text-xs border border-slate-200 rounded px-2 py-1 w-20 bg-white"
                    value={q.chapter}
                    onChange={(e) => updatePreviewField(idx, "chapter", e.target.value)}
                    placeholder="챕터"
                  />
                  <input
                    className="text-xs border border-slate-200 rounded px-2 py-1 flex-1 bg-white"
                    value={q.topic}
                    onChange={(e) => updatePreviewField(idx, "topic", e.target.value)}
                    placeholder="토픽"
                  />
                  <select
                    className="text-xs border border-slate-200 rounded px-2 py-1 bg-white"
                    value={q.difficulty}
                    onChange={(e) => updatePreviewField(idx, "difficulty", Number(e.target.value))}
                  >
                    <option value={1}>난이도 1</option>
                    <option value={2}>난이도 2</option>
                    <option value={3}>난이도 3</option>
                  </select>
                </div>
                <textarea
                  className="w-full text-sm border border-slate-200 rounded px-3 py-2 mb-3 bg-white resize-none"
                  rows={2}
                  value={q.question}
                  onChange={(e) => updatePreviewField(idx, "question", e.target.value)}
                />
                <div className="flex flex-col gap-1 mb-3">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`answer-${idx}`}
                        checked={q.answer === oi}
                        onChange={() => updatePreviewField(idx, "answer", oi)}
                        className="accent-green-500"
                      />
                      <input
                        className="text-xs border border-slate-200 rounded px-2 py-1 flex-1 bg-white"
                        value={opt}
                        onChange={(e) => {
                          const opts = [...q.options];
                          opts[oi] = e.target.value;
                          updatePreviewField(idx, "options", opts);
                        }}
                      />
                    </div>
                  ))}
                </div>
                <textarea
                  className="w-full text-xs border border-slate-200 rounded px-3 py-2 bg-white resize-none text-slate-500"
                  rows={2}
                  placeholder="해설"
                  value={q.explanation}
                  onChange={(e) => updatePreviewField(idx, "explanation", e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {saveResult && (
        <div
          className={`p-4 rounded-xl text-sm font-medium ${
            saveResult.error
              ? "bg-red-50 border border-red-200 text-red-700"
              : "bg-green-50 border border-green-200 text-green-700"
          }`}
        >
          {saveResult.error
            ? `저장 실패: ${saveResult.error}`
            : `${saveResult.success}개 문제가 저장되었습니다.`}
        </div>
      )}
    </div>
  );
}
