import Link from "next/link";

export default function ResultsPage() {
  return (
    <div className="max-w-xl mx-auto px-6 py-20 text-center">
      <p className="text-slate-400 text-sm mb-4">
        퀴즈를 마치면 결과가 여기에 표시됩니다.
      </p>
      <Link href="/" className="text-blue-600 hover:underline text-sm">
        홈으로 돌아가기
      </Link>
    </div>
  );
}
