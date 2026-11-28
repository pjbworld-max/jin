import Link from 'next/link';
import catalog from '../content/catalog.json';
import Resume from './workspace/resume';

export default function Home() {
  return <main className="shell compass-shell">
    <Resume />
    <section className="paper" id="chapters"><h2>안전 학습 자료실</h2><details><summary>1~16장 서브노트 찾아보기</summary><ul className="catalog">
      {catalog.map(ch => <li key={ch.id}><Link href={`/chapters/${ch.id}/`}><span>제{ch.id}장</span><strong>{ch.title}</strong></Link></li>)}
    </ul></details></section></main>;
}
