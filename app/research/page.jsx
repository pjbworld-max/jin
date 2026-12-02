import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import catalog from '../../content/catalog.json';

export const metadata = { title: '안전 연구 자료실 · 안전나침반' };

export default function Research() {
  return <main className="shell">
    <IllustratedHeader theme="research">
      <p>연구실</p>
      <h1>안전 연구 자료실</h1>
      <p>관심 있는 안전 주제를 고르고, 현장 사례를 조사하거나 연구 질문을 만드는 데 활용하세요.</p>
    </IllustratedHeader>
    <section aria-labelledby="research-topics-title">
      <h2 id="research-topics-title">장별 연구 주제</h2>
      <ul className="catalog">{catalog.map(ch =>
        <li key={ch.id}><Link href={`/chapters/${ch.id}/#research`}>
          <span>제{ch.id}장 · {ch.title}</span><strong>{ch.research}</strong>
        </Link></li>)}</ul>
    </section>
    <section className="paper" aria-labelledby="research-examples-title">
      <h2 id="research-examples-title">연구 설계 예시</h2>
      <h3>직무재해분석(JHA)을 활용한 안전교육 연구</h3>
      <p>현장 구성원마다 어떤 안전교육이 필요하다고 보는지 비교하는 Q방법론 예시입니다. 연구 질문과 면담 문항을 작성해 볼 수 있습니다.</p>
      <p className="basis-inline">연구 주제의 교재 근거 · <Link href="/chapters/12/#summary-topic-10">12장 직무재해분석</Link> · <Link href="/chapters/13/#summary-topic-5">13장 교육 요구 사항 평가</Link></p>
      <Link href="/research/q-jha/">직무재해분석 연구 설계 예시 보기 <span aria-hidden="true">→</span></Link>
    </section>
  </main>;
}
