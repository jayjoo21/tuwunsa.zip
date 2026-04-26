import { supabase } from "@/lib/supabase";
import Link from "next/link";

interface ChapterStats {
  chapter: string;
  count: number;
}

async function getChapterStats(): Promise<ChapterStats[]> {
  const { data, error } = await supabase.from("questions").select("chapter");

  if (error || !data) return [];

  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.chapter] = (counts[row.chapter] ?? 0) + 1;
  }

  return Object.entries(counts)
    .map(([chapter, count]) => ({ chapter, count }))
    .sort((a, b) => a.chapter.localeCompare(b.chapter, "ko"));
}

export default async function HomePage() {
  const chapters = await getChapterStats();

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          투운사<span className="text-blue-600">.zip</span>
        </h1>
        <p className="text-slate-500 text-lg">투자자산운용사 시험 대비 퀴즈</p>
      </div>

      {chapters.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-5xl mb-4">📂</p>
          <p className="text-lg font-medium text-slate-500 mb-2">아직 문제가 없습니다</p>
          <p className="text-sm">
            <Link href="/admin" className="text-blue-600 hover:underline">
              관리자 페이지
            </Link>
            에서 문제를 추가해주세요.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-700">챕터 선택</h2>
            <span className="text-sm text-slate-400">
              총 {chapters.reduce((s, c) => s + c.count, 0)}문제
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {chapters.map(({ chapter, count }) => (
              <Link
                key={chapter}
                href={`/quiz/${encodeURIComponent(chapter)}`}
                className="group bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl font-bold text-blue-600">{chapter}</span>
                  <span className="text-xs bg-slate-100 text-slate-500 rounded-full px-2 py-1">
                    {count}문제
                  </span>
                </div>
                <p className="text-sm text-slate-400 group-hover:text-slate-600 transition-colors">
                  클릭해서 퀴즈 시작 →
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-xl text-center">
            <Link
              href="/quiz/all"
              className="text-blue-700 font-semibold hover:underline"
            >
              전체 문제 랜덤으로 풀기 →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
