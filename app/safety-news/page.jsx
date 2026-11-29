import SafetyNews from './safety-news';

export const metadata = {
  title: '안전소식·사례 · 안전나침반',
  description: '공식 사고 알림, 재해조사보고서, 재난 대응 소식과 현장 점검 질문',
};

export default function SafetyNewsPage() {
  return <main className="shell safety-news">
    <SafetyNews />
  </main>;
}
