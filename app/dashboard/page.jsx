'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import catalog from '../../content/catalog.json';
import { empty, readRecords, validate, writeRecords } from '../../lib/records.mjs';
import { assess, assessmentKey, decodeAssessment } from '../../lib/assessment.mjs';
import { caseProgress, listCases } from '../../lib/cases.mjs';

export default function Dashboard() {
  const [data, setData] = useState(empty);
  const [incoming, setIncoming] = useState(null);
  const [message, setMessage] = useState('');
  useEffect(() => setData(readRecords()), []);
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(readRecords(), null, 2)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url; link.download = '안전관리-학습기록.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function preview(event) {
    const file = event.target.files?.[0];
    setIncoming(null);
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('백업 파일 크기가 5MB를 넘습니다.');
      setIncoming(validate(JSON.parse(await file.text())));
      setMessage('파일을 확인했습니다. 적용할 내용을 아래에서 검토하세요.');
    } catch (error) { setMessage(error.message); }
  }
  function merge() {
    try {
      const current = readRecords();
      const merged = {...current, entries: {...incoming.entries, ...current.entries}};
      writeRecords(merged); setData(merged); setIncoming(null);
      setMessage('기록을 추가했습니다. 같은 항목의 현재 기록을 유지했습니다.');
    } catch (error) { setMessage(error.message); }
  }
  const counts = catalog.map(ch => [ch, Object.keys(data.entries).filter(k => k.startsWith(`ch${ch.id}:`)).length]);
  const diagnosis = assess(decodeAssessment(data.entries[assessmentKey]));
  const cases = listCases(data.entries);
  return <main className="shell"><header className="hero"><p>학습과 진단 기록</p><h1>기록과 백업</h1>
    <p>현재 브라우저에 작성한 학습·진단 기록을 확인하세요.</p></header>
    <section className="paper"><h2>안전관리시스템 자가점검</h2>
      <p>평가 가능 {diagnosis.assessed}/{diagnosis.size}항목 · 종합 점수 {diagnosis.total === null ? '미산출' : `${diagnosis.total}/100`}</p>
      <Link href="/assessment/">안전진단 열기</Link>
      {' · '}<Link href="/improvement/">목표 점수와 진단 변화</Link>
    </section>
    <section className="paper"><h2>개선과제</h2>
      {!cases.length && <p>아직 작성한 사례가 없습니다.</p>}
      <ul className="case-list">{cases.map(record => <li key={record.id}>
        <Link href={`/workspace/?case=${record.id}`}>{record.scope}</Link>
        <span>{caseProgress(record).status}</span>
      </li>)}</ul>
      <Link href="/workspace/">개선과제 작업공간</Link>
    </section>
    <section className="paper"><h2>기록 백업과 가져오기</h2>
      <div className="actions"><button onClick={download}>JSON 백업 내려받기</button>
      <label>백업 선택 <input type="file" accept=".json,application/json" onChange={preview}/></label></div>
      <p role="status">{message}</p>
      {incoming && <div><p>가져올 기록 {Object.keys(incoming.entries).length}개 · 같은 항목은 현재 기록을 유지합니다.</p>
      <button onClick={merge}>기록 추가</button> <button onClick={() => setIncoming(null)}>취소</button></div>}
    </section>
    <section className="paper"><h2>장별 작성 현황</h2><p>기록이 있는 장 {counts.filter(([, count]) => count).length} / 16</p>
      <table><thead><tr><th>장</th><th>기록</th></tr></thead><tbody>{counts.map(([ch,count]) =>
        <tr key={ch.id}><td><Link href={`/chapters/${ch.id}/`}>제{ch.id}장 {ch.title}</Link></td><td>{count ? `${count}개` : '미입력'}</td></tr>)}</tbody></table>
    </section></main>;
}
