'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FollowUp from './follow-up';
import { caseKey, listCases, makeFollowUpCase } from '../../lib/cases.mjs';
import { followUps } from '../../lib/follow-up.mjs';
import { assess, assessmentDraftKey, assessmentKey, assessmentTemplateLabel, assessmentTemplates, blankAssessment, decodeAssessment, options, reportText } from '../../lib/assessment.mjs';
import { readRecords, saveRecord, writeRecords } from '../../lib/records.mjs';

const responseStates = {'0':'unimplemented', '1':'partial', '2':'checked', unknown:'deferred'};

export default function Assessment() {
  const router = useRouter();
  const [record, setRecord] = useState(blankAssessment);
  const [ready, setReady] = useState(false);
  const [customScope, setCustomScope] = useState(false);
  const [hasLegacy, setHasLegacy] = useState(false);
  const [status, setStatus] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [followUpNotice, setFollowUpNotice] = useState('');
  useEffect(() => {
    const {entries} = readRecords();
    const saved = decodeAssessment(entries[assessmentKey]);
    setRecord(saved);
    setCustomScope(saved.custom);
    setHasLegacy(Boolean(entries[assessmentDraftKey(blankAssessment())]));
    setReady(true);
  }, []);

  function selectTemplate(template, scope, custom = false) {
    const data = readRecords();
    const fresh = {...blankAssessment(), template, scope, custom};
    const currentKey = assessmentDraftKey(record);
    const nextKey = assessmentDraftKey(fresh);
    if (currentKey === nextKey) {
      setCustomScope(custom);
      return;
    }
    const shouldKeep = record.scope.trim() || record.date || Object.values(record.answers).some(Boolean);
    if (shouldKeep) data.entries[currentKey] = JSON.stringify(record);
    const next = data.entries[nextKey] ? decodeAssessment(data.entries[nextKey]) : fresh;
    data.entries[assessmentKey] = JSON.stringify(next);
    try {
      writeRecords(data);
      setRecord(next);
      setCustomScope(next.custom);
      setHasLegacy(Boolean(data.entries[assessmentDraftKey(blankAssessment())]));
      setStatus(template ? `${assessmentTemplateLabel(next)} 문항을 열었습니다.` : '이전에 저장한 공통 진단을 열었습니다.');
    } catch {
      setStatus('브라우저에 기록을 저장하지 못했습니다. 현재 진단은 그대로 열려 있습니다.');
    }
  }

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
  const followUpItems = followUps(record);
  function addCase(item) {
    try {
      const scope = record.scope.trim();
      if (!scope) return;
      const existing = listCases(readRecords().entries).find(entry =>
        entry.scope === scope && (entry.template || '') === record.template && entry.focus === item.id && entry.kind === item.kind && !entry.actionDone);
      const task = existing ?? makeFollowUpCase(crypto.randomUUID().replaceAll('-', ''), new Date().toISOString(), {...record, scope}, item);
      if (!existing) saveRecord(caseKey(task.id), JSON.stringify(task));
      router.push(`/workspace/?case=${task.id}`);
    } catch {
      setFollowUpNotice('개선과제를 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
    }
  }
  const nextArea = result.rows.find(row => row.answered < row.items.length);
  const needsScope = !record.scope.trim();
  const nextHref = needsScope ? '#assessment-scope' : nextArea ? `#area-${nextArea.id}` : '#assessment-results';
  const nextLabel = needsScope ? '점검 범위 선택하기' : nextArea ? `${nextArea.name} 점검하기` : '진단 결과 보기';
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

  return <main className="shell assessment-screen">
    <header className="assessment-hero" id="assessment-top">
      <div className="assessment-intro">
        <p className="assessment-kicker">안전관리시스템 자가점검</p>
        <h1>우리 일터 안전진단</h1>
        <p>6개 영역 18문항으로 현재 상태를 살피고, 개선이 필요한 영역을 찾으세요.</p>
        <div className="assessment-hero-actions">
          <a className="assessment-start" href={nextHref}>{nextLabel} <span aria-hidden="true">↓</span></a>
          {nextHref !== '#assessment-results' && <a href="#assessment-results">진단 결과</a>}
        </div>
      </div>
      <div className="assessment-gauge" style={{'--assessment-progress': `${100 * result.assessed / result.size}%`}}>
        <div className="assessment-gauge-content">
          <span>평가된 문항</span>
          <strong>{result.assessed}<small> / {result.size}</small></strong>
        </div>
      </div>
    </header>
    <nav className="assessment-overview" aria-labelledby="assessment-overview-title">
      <h2 id="assessment-overview-title">점검 영역</h2>
      <ul className="assessment-overview-list">
        {result.rows.map(row => <li key={row.id}>
          <a href={`#area-${row.id}`} className="assessment-area-link">
            <strong>{row.name}</strong><span>{row.assessed}/{row.items.length} 평가</span>
            <div className="assessment-segments" aria-hidden="true">
              {row.items.map((item, index) => <i key={item.question} data-filled={index < row.assessed} />)}
            </div>
          </a>
        </li>)}
      </ul>
    </nav>
    <section className="paper assessment-section" id="assessment-scope" tabIndex={-1}><h2>점검 정보</h2>
      <fieldset className="assessment-fieldset" disabled={!ready}>
        <legend>점검 범위</legend>
        <div className="assessment-choices">
          {assessmentTemplates.map(({id, label}) => <button type="button" key={id} aria-pressed={!record.custom && record.template === id}
            onClick={() => selectTemplate(id, label)}>{label}</button>)}
          <button type="button" aria-expanded={customScope} aria-controls="custom-scope"
            onClick={() => {
              if (!record.custom) selectTemplate(record.template || 'general', '', true);
              else setCustomScope(!customScope);
            }}>직접 입력</button>
          {hasLegacy && record.template && <button type="button" onClick={() => selectTemplate('', '')}>기존 공통 진단 열기</button>}
        </div>
        <p className="assessment-hint">범위나 양식을 바꾸면 그에 맞는 문항과 저장된 응답을 엽니다.</p>
        <div id="custom-scope" hidden={!customScope}>
          <label className="note">사용할 문항 양식
            <select value={record.template || 'general'} onChange={e => selectTemplate(e.target.value, record.scope, true)}>
              {assessmentTemplates.map(({id,label}) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="note">세부 점검 범위
            <input maxLength={100} placeholder="예) 본관 야간 대피훈련" value={record.scope}
              onChange={e => update({...record,scope:e.target.value})}/>
          </label>
          <p className="assessment-hint">직접 입력한 범위는 문항 양식마다 한 건씩 저장됩니다.</p>
        </div>
        {record.scope && !customScope && <p className="assessment-hint">선택한 범위 · {record.scope} / 문항 양식 · {assessmentTemplateLabel(record)}</p>}
      </fieldset>
      <label className="note assessment-date">기준일<input disabled={!ready} type="date" value={record.date} onChange={e => update({...record,date:e.target.value})}/></label>
      <p>5장 안전관리시스템 개념 기반의 자체 점검입니다. 공식 안전관리등급이나 현장 안전 판정을 대신하지 않습니다.</p>
      <details className="assessment-guide"><summary>응답과 점수 기준</summary><ul className="assessment-scale">
        <li><strong>0점 · 미실행</strong> — 점검 범위에서 실행하지 않았음을 확인했습니다.</li>
        <li><strong>1점 · 일부 실행 또는 근거 불충분</strong> — 일부 실행을 확인했거나, 실행 정황은 있으나 충분히 확인하기 어렵습니다.</li>
        <li><strong>2점 · 실행 및 근거 확인</strong> — 실행 사실을 확인했습니다. 실제로 확인한 근거를 체크하거나 메모하면 점수에 반영됩니다.</li>
        <li><strong>미평가 · 확인할 자료 없음</strong> — 자료나 관찰이 부족해 실행 여부를 판단하기 어렵습니다.</li>
      </ul></details>
      <p className="assessment-save" role="status">{status}</p>
    </section>
    {result.rows.map(domain => <section className="paper assessment-section" id={`area-${domain.id}`} key={domain.id} tabIndex={-1}>
      <div className="assessment-section-heading">
        <h2>{domain.name}</h2>
        <span>{domain.assessed}/{domain.items.length} 평가</span>
      </div>
      <ol className="assessment-questions">{domain.items.map(({question, check, example, sources},i) => {
        const id = `${domain.id}-${i}`;
        const selected = record.answers[id] || '';
        const checks = record.evidenceChecks[id] || [];
        const memo = record.evidence[id] || '';
        const hasEvidence = checks.length > 0 || Boolean(memo.trim());
        const state = selected === '2' && !hasEvidence ? 'waiting' : responseStates[selected] || 'empty';
        return <li key={id} id={`question-${id}`} tabIndex={-1} data-state={state}>
          <fieldset className="assessment-fieldset" disabled={!ready}>
            <legend>{question}</legend>
            <div className="assessment-choices assessment-ratings">
              {options.slice(1).map(([value,,label]) => <button type="button" key={value} data-answer={value} aria-pressed={selected === value}
                onClick={() => update({...record,answers:{...record.answers,[id]:selected === value ? '' : value}})}>{label}</button>)}
            </div>
          </fieldset>
          {state === 'waiting' && <p className="assessment-response-state">근거 입력 대기</p>}
          {state === 'checked' && <p className="assessment-response-state">근거 기록됨</p>}
          {state === 'deferred' && <p className="assessment-response-state">미평가 · 확인할 자료 없음</p>}
          <details className="assessment-guide">
            <summary>판단 기준과 근거 예시</summary>
            <p>{check}</p>
            {example && <p><strong>가상 예시</strong> · {example}</p>}
          </details>
          {['1','2'].includes(selected) && <fieldset className="assessment-fieldset assessment-evidence" disabled={!ready}>
            <legend>확인한 근거 <span>{selected === '2' ? '체크 또는 메모 1개 이상' : '선택'}</span></legend>
            <div className="assessment-checks">
              {Object.entries(sources).map(([key,label]) => <label key={key}>
                <input type="checkbox" checked={checks.includes(key)} onChange={e => update({...record,evidenceChecks:{
                  ...record.evidenceChecks,[id]:e.target.checked ? [...checks,key] : checks.filter(value => value !== key),
                }})}/><span>{label}</span>
              </label>)}
            </div>
            {selected === '2' && !hasEvidence && <p className="assessment-hint">확인 근거를 남기면 2점이 반영됩니다.</p>}
          </fieldset>}
          {selected && selected !== 'unknown' && <details className="assessment-memo">
            <summary>{memo.trim() ? '저장된 메모 보기·수정' : '다른 근거·메모 추가'}</summary>
            <label className="note">{i+1}번 문항 메모
              <input disabled={!ready} maxLength={300} value={memo} placeholder="예) 확인한 문서명 또는 관찰한 내용"
                onChange={e => update({...record,evidence:{...record.evidence,[id]:e.target.value}})}/>
            </label>
          </details>}
        </li>;
      })}</ol>
      <a className="assessment-return" href="#assessment-overview-title">점검 영역 목록으로 ↑</a>
    </section>)}
    <section className="paper assessment-section" id="assessment-results" tabIndex={-1}><h2>진단 결과</h2>
      <FollowUp items={followUpItems} scope={record.scope.trim()} ready={ready} addCase={addCase} notice={followUpNotice} />
      {!followUpItems.length && result.total === null && <p>응답을 선택하면 보완할 항목과 확인할 근거가 여기에 나타납니다.</p>}
      <div className="assessment-score-banner">
        <div><span>종합 점수</span><strong>{result.total === null ? '산출 대기' : `${result.total}/100`}</strong></div>
        <p>{result.total === null ? `18개 중 ${result.size - result.assessed}문항의 평가가 남았습니다.` : '영역별 점수와 후속 조치를 확인하세요.'}</p>
      </div>
      <div className="assessment-grid">{result.rows.map(row => <article key={row.id} className="assessment-card">
        <h3>{row.name}</h3><p><strong>{row.status}</strong> · {row.assessed}/{row.items.length}항목 평가</p>
        {row.score !== null && <div className="assessment-score-line"><meter min="0" max="100" value={row.score} aria-label={row.name+' 점수'} /><strong>{row.score}/100</strong></div>}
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
