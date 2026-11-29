import SafetyNews from './safety-news';
import { newsReviewedOn } from '../../content/safety-news.mjs';
import IllustratedHeader from '../illustrated-header';

export const metadata = {
  title: '안전소식·사례 · 안전나침반',
  description: '공식 사고 알림, 재해조사보고서, 재난 대응 소식과 현장 점검 질문',
};

export default function SafetyNewsPage() {
  return <main className="shell safety-news">
    <IllustratedHeader theme="news">
      <p>안전나침반</p>
      <h1>안전소식·사례</h1>
      <p>사고·재난 사례를 읽고, 우리 현장에서 확인할 항목을 찾아보세요.</p>
      <p className="news-review-date">선별 자료 확인일 <time dateTime={newsReviewedOn}>{newsReviewedOn}</time></p>
    </IllustratedHeader>
    <SafetyNews />
  </main>;
}
