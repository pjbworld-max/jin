'use client';

import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import { BasisLink } from '../basis-links';
import { useEffect, useState } from 'react';
import catalog from '../../content/catalog.json';
import { empty, readRecords, validate, writeRecords } from '../../lib/records.mjs';
import { assess, assessmentKey, decodeAssessment } from '../../lib/assessment.mjs';
import { caseProgress, listCases } from '../../lib/cases.mjs';
import { decodeImprovement, improvementKey, summarizeImprovement } from '../../lib/improvement.mjs';
import { additionalFruitClaims, mergeFruitClaims, rewardsKey } from '../../lib/rewards.mjs';
import RewardCard from '../reward-card';

export default function Dashboard() {
  const [data, setData] = useState(empty);
  const [incoming, setIncoming] = useState(null);
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setData(readRecords());
    setReady(true);
  }, []);
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(readRecords(), null, 2)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url; link.download = '안전나침반-내-기록.json'; link.click();
    setMessage('기록 파일을 내려받았습니다. 파일은 브라우저의 다운로드 목록에서 찾을 수 있습니다.');
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function preview(event) {
    const file = event.target.files?.[0];
    setIncoming(null);
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('기록 파일은 5MB까지 가져올 수 있습니다.');
      setIncoming(validate(JSON.parse(await file.text())));
      setMessage('파일을 읽었습니다. 추가할 기록 수를 확인하세요.');
    } catch { setMessage(file.size > 5_000_000
      ? '기록 파일은 5MB까지 가져올 수 있습니다.'
      : '파일을 읽을 수 없습니다. 안전나침반에서 내려받은 기록 파일을 선택하세요.'); }
  }
  function merge() {
    try {
      const current = readRecords();
      const added = Object.keys(incoming.entries).filter(id => !Object.hasOwn(current.entries, id)).length;
      const merged = {...current, entries: {...incoming.entries, ...current.entries}};
      if (incoming.entries[rewardsKey]) {
        merged.entries[rewardsKey] = mergeFruitClaims(current.entries[rewardsKey], incoming.entries[rewardsKey]);
      }
      writeRecords(merged); setData(merged); setIncoming(null);
      setMessage(`기록 ${added}개를 가져왔습니다.`);
    } catch { setMessage('기록을 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.'); }
  }
  const entryIds = Object.keys(data.entries);
  const notes = catalog.map(ch => [ch, entryIds.filter(k => k.startsWith(`ch${ch.id}:`) && data.entries[k].trim()).length])
    .filter(([,count]) => count);
  const current = decodeAssessment(data.entries[assessmentKey]);
  const diagnosis = assess(current);
  const hasAnswers = diagnosis.rows.some(row => row.answered);
  const comparison = summarizeImprovement(decodeImprovement(data.entries[improvementKey]));
  const cases = listCases(data.entries);
  const incomingIds = incoming ? Object.keys(incoming.entries) : [];
  const newCount = incomingIds.filter(id => !Object.hasOwn(data.entries, id)).length;
  const newFruitClaims = incoming ? additionalFruitClaims(data.entries[rewardsKey], incoming.entries[rewardsKey]).length : 0;
  return <main className="shell my-records">
    <IllustratedHeader theme="records"><h1>내 기록</h1>
      <p>작성하던 진단을 이어가거나, 저장한 개선과제와 학습 메모를 다시 열 수 있습니다.</p>
    </IllustratedHeader>
    <p className="records-local">기록은 지금 사용하는 브라우저에 자동으로 저장됩니다. <a href="#transfer-records">다른 기기로 기록 옮기기</a></p>
    <p className="basis-inline"><BasisLink section="records">기록과 자료 관리의 근거</BasisLink></p>
    <RewardCard entries={data.entries} />
    <section className="paper"><h2>내 안전진단</h2>
      {ready && (hasAnswers ? <>
        {current.scope && <p><strong>{current.scope}</strong></p>}
        <p>{diagnosis.assessed}/{diagnosis.size}문항 평가됨
          {diagnosis.total !== null ? ` · 종합 점수 ${diagnosis.total}/100`
            : diagnosis.scoredOnly !== null ? ` · 참고 점수 ${diagnosis.scoredOnly}/100` : ''}</p>
      </> : <p>아직 답한 진단 문항이 없습니다.</p>)}
      {comparison.baseline !== null && <p>저장한 기준 점수 <strong>{comparison.baseline}점</strong>
        {comparison.recent !== null && ` · 재진단 ${comparison.recent}점`}</p>}
      <div className="actions"><Link className="cta" href={hasAnswers ? '/assessment/#resume' : '/assessment/'}>
        {diagnosis.total !== null ? '진단 결과 보기' : hasAnswers ? '자가진단 이어하기' : '자가진단 시작하기'}</Link>
        {hasAnswers && diagnosis.total === null && <Link href="/assessment/#assessment-results">현재 결과 보기</Link>}
        <Link href="/improvement/">점수 변화 보기</Link>
      </div>
    </section>
    <section className="paper"><h2>저장한 개선과제</h2>
      {ready && !cases.length && <p>자가진단 결과에서 할 일을 저장하면 여기에 나타납니다.</p>}
      <ul className="case-list">{cases.map(record => <li key={record.id}>
        <div><Link href={`/workspace/?case=${record.id}`}>{record.values.action?.trim() || record.scope}</Link>
          {record.values.action?.trim() && <small>{record.scope}</small>}</div>
        <span>{caseProgress(record).status}</span>
      </li>)}</ul>
      <Link href="/workspace/">개선과제 열기</Link>
    </section>
    <section className="paper"><h2>학습 메모</h2>
      {ready && !notes.length && <p>서브노트에 답안이나 실습 기록을 쓰면 해당 장이 여기에 표시됩니다.</p>}
      {notes.length > 0 && <ul className="case-list">{notes.map(([ch,count]) =>
        <li key={ch.id}><Link href={`/chapters/${ch.id}/`}>제{ch.id}장 {ch.title}</Link><span>{count}개</span></li>)}</ul>}
      <Link href="/library/">서브노트 찾기</Link>
    </section>
    <section className="paper" id="transfer-records"><h2>기록 파일로 보관·옮기기</h2>
      <p>휴대폰이나 다른 브라우저에서도 이어서 하려면, 이곳에서 기록을 파일로 내려받아 옮긴 뒤 안전나침반에서 다시 가져오세요.</p>
      <div className="record-transfer">
        <div><h3>1. 이 기기에서 파일로 저장</h3>
          <p>자가진단, 비교 점수, 개선과제, 학습·연구 기록을 한 파일로 보관합니다.</p>
          <button type="button" disabled={!ready || !entryIds.length} onClick={download}>기록 파일 내려받기</button>
          {ready && !entryIds.length && <p className="assessment-hint">내려받을 기록이 아직 없습니다.</p>}
        </div>
        <div><h3>2. 옮긴 기기에서 파일 열기</h3>
          <p>받아 둔 기록 파일을 고르면 추가할 기록 수가 표시됩니다.</p>
          <label className="note">가져올 기록 파일<input type="file" accept=".json,application/json" onChange={preview}/></label>
        </div>
      </div>
      <p role="status">{message}</p>
      {incoming && <div className="score-readiness"><p>추가할 기록 <strong>{newCount}개</strong> · 이미 있는 기록 {incomingIds.length - newCount}개</p>
        {incomingIds.length > newCount && <p>같은 항목은 이 브라우저에 있는 기록을 유지합니다.</p>}
        <div className="actions">
          {newFruitClaims > 0 && <p>추가할 안전 열매 획득 기록 {newFruitClaims}건</p>}
          <button className="diagnosis-primary" disabled={newCount === 0 && newFruitClaims === 0} onClick={merge}>이 브라우저에 추가</button>
          <button className="diagnosis-secondary" onClick={() => {setIncoming(null); setMessage('');}}>닫기</button>
        </div>
      </div>}
    </section>
  </main>;
}
