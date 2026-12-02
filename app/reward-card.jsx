'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readRecords } from '../lib/records.mjs';
import { fruitBalance, fruitKinds } from '../lib/rewards.mjs';
import { BasisLink } from './basis-links';

export default function RewardCard({ entries }) {
  const [localEntries, setLocalEntries] = useState(null);
  useEffect(() => {
    if (entries) return;
    const sync = () => setLocalEntries(readRecords().entries);
    sync();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [entries]);

  const balance = fruitBalance(entries ?? localEntries ?? {});
  return <section className="paper fruit-card" id="safety-fruit" aria-labelledby="fruit-title">
    <div className="fruit-card-heading">
      <div><h2 id="fruit-title">안전 열매</h2>
        <p>진단과 개선 활동을 마칠 때 쌓이는 활동 기록입니다.</p></div>
      <strong className="fruit-count"><span className="fruit-symbol" aria-hidden="true"><i/><i/></span> {entries || localEntries ? balance.count : '—'}개</strong>
    </div>
    <ul className="fruit-rules">{Object.entries(fruitKinds).map(([kind, {points,label,note}]) => <li key={kind}>
      <strong>{label}</strong> <span>+{points}개</span><small>{note}</small>
    </li>)}</ul>
    <p className="fruit-note">현재 브라우저에 저장되는 활동 보상입니다. 안전진단 점수는 별도로 표시됩니다.</p>
    <p className="basis-inline"><BasisLink section="app">안전 열매 운영 기준</BasisLink></p>
    {!entries && <Link href="/dashboard/#safety-fruit">내 기록에서 보기 →</Link>}
  </section>;
}
