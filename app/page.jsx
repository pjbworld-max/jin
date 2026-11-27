import Link from 'next/link';
import catalog from '../content/catalog.json';

export default function Home() {
  return <main className="shell"><header className="hero"><p>공공기관 안전관리 개론</p>
    <h1>안전관리 현황을 점검하세요</h1>
    <p>여섯 영역의 실행 상태와 근거를 확인하고, 보완할 항목을 찾아 관련 학습으로 이어가세요.</p>
    <div className="actions"><Link className="cta" href="/assessment/">안전진단 시작</Link>
      <Link className="cta" href="/dashboard/">내 기록 보기</Link></div></header>
    <h2 id="chapters">1~16장 학습실</h2><ul className="catalog">
      {catalog.map(ch => <li key={ch.id}><Link href={`/chapters/${ch.id}/`}><span>제{ch.id}장</span><strong>{ch.title}</strong></Link></li>)}
    </ul></main>;
}
