import Link from 'next/link';
import catalog from '../content/catalog.json';

export default function Home() {
  return <main className="shell"><header className="hero"><p>공공기관 안전관리 개론</p>
    <h1>1~16장 안전관리 학습실</h1>
    <p>서브노트를 읽고, 사례에 답을 써 보고, 관심 있는 주제를 연구 질문으로 발전시켜 보세요.</p>
    <Link className="cta" href="/chapters/13/">13장 교육 요구 분석</Link></header>
    <h2>장별 목차</h2><ul className="catalog">
      {catalog.map(ch => <li key={ch.id}><Link href={`/chapters/${ch.id}/`}><span>제{ch.id}장</span><strong>{ch.title}</strong></Link></li>)}
    </ul></main>;
}
