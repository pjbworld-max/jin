'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { assess, assessmentKey, blankAssessment, decodeAssessment, domains, options, reportText } from '../../lib/assessment.mjs';
import { readRecords, saveRecord } from '../../lib/records.mjs';

export default function Assessment() {
  const [record, setRecord] = useState(blankAssessment);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => {
    setRecord(decodeAssessment(readRecords().entries[assessmentKey]));
    setReady(true);
  }, []);

  function update(next) {
    setRecord(next);
    try {
      saveRecord(assessmentKey, JSON.stringify(next));
      setStatus('이 브라우저에 저장했습니다.');
    } catch {
      setStatus('브라우저에 저장하지 못했습니다. 결과 텍스트를 복사하거나 내려받으세요.');
    }
  }
  const result = assess(record);
  const report = reportText(record, result);
  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setCopyStatus('결과를 복사했습니다.');
    } catch {
      setCopyStatus('자동 복사를 사용할 수 없습니다. 아래 결과를 직접 선택해 복사하세요.');
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([report], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = '안전관리시스템-자가점검.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  return <main className="shell">
    <header className="hero"><p>공공기관 안전관리 실습</p><h1>안전관리시스템 자가점검</h1>
      <p>점검 범위를 정하고, 여섯 영역 18개 항목에 답하세요. 결과에서 확인이 필요한 근거와 후속 조치를 검토할 수 있습니다.</p>
      <a className="cta" href="#assessment-results">진단 결과 보기</a>
    </header>
    <section className="paper"><h2>점검 정보</h2>
      <div className="assessment-meta">
        <label className="note">점검 범위<input disabled={!ready} maxLength={100} placeholder="예: 공공시설 정기점검 업무" value={record.scope} onChange={e => update({...record,scope:e.target.value})}/></label>
        <label className="note">기준일<input disabled={!ready} type="date" value={record.date} onChange={e => update({...record,date:e.target.value})}/></label>
      </div>
      <p>5장 안전관리시스템 개념 기반의 자체 점검입니다. 공식 안전관리등급이나 현장 안전 판정을 대신하지 않습니다.</p>
      <ul className="assessment-scale">
        <li><strong>0점 · 미실행</strong> — 점검 범위에서 실행하지 않았음을 확인했습니다.</li>
        <li><strong>1점 · 일부 실행 또는 근거 불충분</strong> — 일부 실행을 확인했거나, 실행 정황은 있으나 충분히 확인하기 어렵습니다.</li>
        <li><strong>2점 · 실행 및 근거 확인</strong> — 실행 사실을 기록이나 직접 관찰로 확인했습니다. 확인 근거를 입력하면 점수에 반영됩니다.</li>
        <li><strong>미평가 · 확인할 자료 없음</strong> — 자료나 관찰이 부족해 실행 여부를 판단하기 어렵습니다.</li>
      </ul>
      <p>문항별 예시를 참고해 실제로 확인한 자료명이나 관찰 내용, 확인 시점을 적으세요.</p>
      <p role="status">{status}</p>
    </section>
    {domains.map(domain => <section className="paper" key={domain.id}>
      <h2>{domain.name}</h2>
      <ol className="assessment-questions">{domain.items.map(({question, check, example},i) => {
        const id = `${domain.id}-${i}`;
        const selected = record.answers[id] || '';
        return <li key={id}>
          <label className="note" htmlFor={id}>{question}</label>
          <details className="assessment-guide">
            <summary>판단 기준과 근거 예시</summary>
            <p>{check}</p>
            <p><strong>가상 예시</strong> · {example}</p>
          </details>
          <select id={id} disabled={!ready} value={selected} onChange={e => update({...record,answers:{...record.answers,[id]:e.target.value}})}>
            {options.map(([value,label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          {selected && <label className="note">{i+1}번 확인 근거 {selected === '2' ? '(점수 산출에 필요)' : '(선택)'}
            <input disabled={!ready} maxLength={300} value={record.evidence[id] || ''}
              onChange={e => update({...record,evidence:{...record.evidence,[id]:e.target.value}})}/>
          </label>}
        </li>;
      })}</ol>
    </section>)}
    <section className="paper" id="assessment-results"><h2>진단 결과</h2>
      <p>평가 가능 {result.assessed}/{result.size}항목 · 종합 점수 <strong>{result.total === null ? '전체 평가 후 산출' : `${result.total}/100`}</strong></p>
      <div className="assessment-grid">{result.rows.map(row => <article key={row.id} className="assessment-card">
        <h3>{row.name}</h3><p><strong>{row.status}</strong> · {row.assessed}/{row.items.length}항목 평가</p>
        {row.score !== null && <p><meter min="0" max="100" value={row.score} aria-label={row.name+' 점수'} /> {row.score}/100</p>}
        {row.missingEvidence > 0 && <p>2점 선택 중 확인 근거가 빠진 항목 {row.missingEvidence}개</p>}
        {row.score === null && <p>미평가 항목을 확인하면 이 영역의 점수가 표시됩니다.</p>}
        {(row.gaps > 0 || row.score === null) && <p>{row.action}</p>}
        {['training','identify','control','review'].includes(row.id) && row.answered > 0 && (row.gaps > 0 || row.score === null) &&
          <Link className="cta" href={`/workspace/?from=${row.id}`}>{row.id === 'training' ? '훈련 격차 분석하기' : '이 영역의 개선과제 시작'}</Link>}
        <p>관련 학습 {row.follow.map(n => <Link className="follow-link" key={n} href={`/chapters/${n}/`}>{n}장</Link>)}</p>
      </article>)}</div>
      <div className="actions"><Link className="cta" href="/improvement/">목표 설정과 개선 체크리스트</Link><button onClick={copy}>결과 복사</button><button onClick={download}>결과 내려받기</button><Link href="/dashboard/">전체 기록 백업</Link></div>
      <p role="status">{copyStatus}</p>
      <details open={copyStatus.startsWith('자동 복사') || undefined}><summary>결과 텍스트 보기</summary><textarea className="assessment-report" aria-label="진단 결과 텍스트" readOnly value={report} /></details>
    </section>
  </main>;
}
