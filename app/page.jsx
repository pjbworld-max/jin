import Link from 'next/link';
import Resume from './workspace/resume';
import RewardCard from './reward-card';

export default function Home() {
  return <main className="shell compass-shell">
    <Resume />
    <RewardCard />
    <section className="paper home-library" id="chapters">
      <div><h2>안전 학습 자료실</h2><p>교재 1~16장 서브노트에서 진단과 개선에 필요한 개념을 찾아보세요.</p></div>
      <Link className="cta" href="/library/">장별 서브노트 찾기 <span aria-hidden="true">→</span></Link>
    </section>
  </main>;
}
