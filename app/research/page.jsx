import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import ResearchTopics from './research-topics';

export const metadata = { title: '안전 연구 자료실 · 안전나침반' };

export default function Research() {
  return <main className="shell">
    <IllustratedHeader theme="research"><h1>연구실</h1>
      <p>관심 분야에서 주제를 찾거나 연구 설계 예시를 열어 보세요.</p>
    </IllustratedHeader>
    <section className="paper research-feature" aria-labelledby="research-examples-title">
      <div><h2 id="research-examples-title">직무재해분석(JHA)과 안전교육 연구</h2>
        <p>Q방법론으로 연구 질문, 면담 질문, 진술문 후보를 작성하는 설계 예시입니다.</p></div>
      <Link className="cta" href="/research/q-jha/">연구 설계 예시 열기 <span aria-hidden="true">→</span></Link>
      <p className="basis-inline"><Link href="/chapters/12/#summary-topic-10">12장 직무재해분석</Link> · <Link href="/chapters/13/#summary-topic-5">13장 교육 요구 사항 평가</Link></p>
    </section>
    <ResearchTopics />
  </main>;
}
