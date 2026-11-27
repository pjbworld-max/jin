import Link from 'next/link';
import catalog from '../content/catalog.json';
import Resume from './workspace/resume';

export default function Home() {
  return <main className="shell"><header className="hero"><p>공공기관 안전관리 개론</p>
    <h1>안전진단과 개선과제</h1>
    <p>안전관리 현황을 점검하고, 확인이 필요한 항목을 개선과제로 정리해 효과까지 기록하세요.</p>
    <Resume /></header>
    <section className="paper"><h2>한 사례로 12~14장 실습하기</h2>
      <p>직무재해분석(JHA)에서 기대 행동을 정하고, 수행 격차를 분석해 개선 조치와 효과 확인 기준을 세웁니다.</p>
      <Link href="/workspace/">개선과제 작업공간 열기</Link>
    </section>
    <h2 id="chapters">1~16장 학습실</h2><ul className="catalog">
      {catalog.map(ch => <li key={ch.id}><Link href={`/chapters/${ch.id}/`}><span>제{ch.id}장</span><strong>{ch.title}</strong></Link></li>)}
    </ul></main>;
}
