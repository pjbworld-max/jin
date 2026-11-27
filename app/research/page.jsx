import Link from 'next/link';
import catalog from '../../content/catalog.json';

export default function Research() {
  return <main className="shell"><header className="hero"><p>연구실</p><h1>교재에서 연구 질문으로</h1>
    <p>각 장의 논문 주제를 검토하고 JHA 기반 안전교육 연구의 면담과 진술문을 설계합니다.</p>
    <Link className="cta" href="/research/q-jha/">JHA·Q방법론 설계 열기</Link></header>
    <h2>장별 연구 주제</h2><ul className="catalog">{catalog.map(ch =>
      <li key={ch.id}><Link href={`/chapters/${ch.id}/#research`}><span>제{ch.id}장 · {ch.title}</span><strong>{ch.research}</strong></Link></li>)}</ul></main>;
}
