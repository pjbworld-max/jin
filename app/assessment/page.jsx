'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import FollowUp, { PriorityChecks } from './follow-up';
import { BasisLink, QuestionBasis } from '../basis-links';
import ScoreStatus from './score-status';
import SafetyGuide from './safety-guide';
import IllustratedHeader from '../illustrated-header';
import { caseKey, caseNeedsFollowUp, listCases, makeFollowUpCase } from '../../lib/cases.mjs';
import { followUps, priorityChecks } from '../../lib/follow-up.mjs';
import { assess, assessmentDraftKey, assessmentKey, assessmentTemplateLabel, assessmentTemplates, blankAssessment, decodeAssessment, hasAssessmentInput, reportText, restartAssessment } from '../../lib/assessment.mjs';
import { readRecords, saveRecord, writeRecords } from '../../lib/records.mjs';
import { linkStoredDiagnosis, syncCompletedDiagnosis } from '../../lib/improvement.mjs';
import { fruitNotice, recordFruits } from '../../lib/rewards.mjs';

const responseStates = {'0':'unimplemented', '1':'partial', '2':'checked', unknown:'deferred'};
const answerChoices = [['2','예'],['0','아니요'],['1','일부만'],['unknown','모르겠어요']];
const answerLabels = Object.fromEntries(answerChoices);

export default function Assessment() {
  const [record, setRecord] = useState(blankAssessment);
  const [ready, setReady] = useState(false);
  const [customScope, setCustomScope] = useState(false);
  const [hasLegacy, setHasLegacy] = useState(false);
  const [status, setStatus] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [followUpNotice, setFollowUpNotice] = useState('');
  const [cases, setCases] = useState([]);
  const [view, setView] = useState('scope');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [reviewQueue, setReviewQueue] = useState([]);
  const [restart, setRestart] = useState(false);
  const [restartError, setRestartError] = useState('');
  useEffect(() => {
    if (restart) document.getElementById('restart-title')?.focus();
  }, [restart]);
  useEffect(() => {
    const data = readRecords();
    const {entries} = data;
    let saved = decodeAssessment(entries[assessmentKey]);
    if (!saved.attempt && saved.scope.trim() && assess(saved).total !== null) {
      try {
        saved = linkStoredDiagnosis(entries, saved);
        writeRecords(data);
      } catch {
        setStatus('이전 진단을 자동 연결하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
      }
    }
    setRecord(saved);
    setCustomScope(saved.custom);
    setHasLegacy(Boolean(entries[assessmentDraftKey(blankAssessment())]));
    setCases(listCases(entries));
    setReady(true);
  }, []);

  function open(target, index = 0, queue = []) {
    setReviewQueue(queue);
    setQuestionIndex(index);
    setView(target);
    window.history.replaceState(null, '', target === 'result' ? '#assessment-results' : window.location.pathname);
    requestAnimationFrame(() => document.getElementById('assessment-step')?.focus());
  }

  useEffect(() => {
    if (!ready) return;
    const hash = window.location.hash;
    const saved = decodeAssessment(readRecords().entries[assessmentKey]);
    if (hash === '#restart') {
      if (hasAssessmentInput(saved)) setRestart(true);
      else open(saved.scope.trim() ? 'questions' : 'scope');
      return;
    }
    if (hash === '#assessment-results') {
      setView('result');
      return;
    }
    const answerIds = assess(saved).rows.flatMap(row => row.items.map((_,i) => `${row.id}-${i}`));
    if (hash === '#resume' && saved.scope.trim()) {
      const index = answerIds.findIndex(id => !saved.answers[id]);
      setQuestionIndex(Math.max(0,index));
      setView(index < 0 ? 'result' : 'questions');
      return;
    }
    const question = hash.match(/^#question-(.+)$/)?.[1];
    if (!question) return;
    const index = answerIds.indexOf(question);
    if (index >= 0) {
      setQuestionIndex(index);
      setView('questions');
    }
  }, [ready]);

  function cancelRestart() {
    setRestart(false);
    setRestartError('');
    if (window.location.hash === '#restart') {
      open(nextUnanswered < 0 ? 'result' : record.scope.trim() ? 'questions' : 'scope', Math.max(0,nextUnanswered));
    }
  }

  function confirmRestart() {
    try {
      const data = readRecords();
      linkStoredDiagnosis(data.entries, decodeAssessment(data.entries[assessmentKey]));
      const next = restartAssessment(data.entries);
      writeRecords({...data, entries:next.entries});
      setRecord(next.record);
      setCustomScope(next.record.custom);
      setHasLegacy(Boolean(next.entries[assessmentDraftKey(blankAssessment())]));
      setRestart(false);
      setRestartError('');
      setCopyStatus('');
      setFollowUpNotice('');
      setStatus('현재 진단을 초기화했습니다.');
      open(next.record.scope.trim() ? 'questions' : 'scope');
    } catch {
      setRestartError('초기화하지 못했습니다. 브라우저 저장 설정을 확인하세요.');
    }
  }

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
    const complete = Boolean(next.scope.trim() && assess(next).total !== null);
    const earnedEvent = complete && !next.rewardCounted;
    try {
      const saved = complete ? {...next, rewardCounted:true, attempt:next.attempt || crypto.randomUUID().replaceAll('-', '')} : next;
      const fruit = saveRecord(assessmentKey, JSON.stringify(saved), entries => {
        if (complete) syncCompletedDiagnosis(entries, saved);
        return earnedEvent ? recordFruits(entries, [{kind:'diagnosis'}]) : 0;
      });
      setRecord(saved);
      setStatus(['이 브라우저에 저장했습니다.', fruitNotice(fruit)].filter(Boolean).join(' '));
    } catch {
      setRecord(next);
      setStatus('브라우저에 저장하지 못했습니다. 결과 텍스트를 복사하거나 내려받으세요.');
    }
  }
  const result = assess(record);
  const report = reportText(record, result);
  const followUpItems = followUps(record);
  const savedCases = cases.filter(entry => entry.scope === record.scope.trim() && entry.template === record.template && caseNeedsFollowUp(entry));
  function addCase(item, due) {
    try {
      const scope = record.scope.trim();
      if (!scope) return;
      const existing = listCases(readRecords().entries).find(entry =>
        entry.scope === scope && entry.template === record.template && entry.focus === item.id && entry.kind === item.kind && caseNeedsFollowUp(entry));
      const task = existing ?? makeFollowUpCase(crypto.randomUUID().replaceAll('-', ''), new Date().toISOString(), {...record, scope}, item);
      if (!existing) {
        if (due) task.values.due = due;
        saveRecord(caseKey(task.id), JSON.stringify(task));
      }
      setCases(previous => [task, ...previous.filter(entry => entry.id !== task.id)]);
      setFollowUpNotice(existing ? '이미 저장한 과제입니다. 이 화면에서 이어서 열 수 있습니다.' : '개선과제를 저장했습니다. 다른 과제도 이 화면에서 계속 저장할 수 있습니다.');
    } catch {
      setFollowUpNotice('개선과제를 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
    }
  }
  const questions = result.rows.flatMap(row => row.items.map((item,i) => ({...item,id:`${row.id}-${i}`,area:row.name})));
  const answered = questions.filter(({id}) => record.answers[id]).length;
  const nextUnanswered = questions.findIndex(({id}) => !record.answers[id]);
  const current = questions[questionIndex];
  function openQuestion(id) {
    const index = questions.findIndex(item => item.id === id);
    if (index >= 0) open('questions', index);
  }
  function reviewPending(queue) {
    const index = questions.findIndex(item => item.id === queue[0]);
    if (index >= 0) open('questions', index, queue);
    else open('result');
  }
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
    <IllustratedHeader visual={<SafetyGuide stage={restart ? 'scope' : view} questionIndex={questionIndex}
        responses={questions.map(({id}) => Boolean(record.answers[id]))} complete={result.total !== null} />}
      steps={<ol className="diagnosis-steps" aria-label="진단 순서">
          {[['scope','범위 선택'],['questions','문항 답변'],['result','결과와 할 일']].map(([id,label],i) =>
            <li key={id} aria-current={view === id ? 'step' : undefined}>{i + 1}. {label}</li>)}
        </ol>}>
      <h1>우리 일터 안전진단</h1>
      <p>일터를 점검하고, 결과에서 필요한 개선 조치를 확인하세요.</p>
    </IllustratedHeader>
    {!restart && ready && hasAssessmentInput(record) && <div className="diagnosis-card">
      <button type="button" className="diagnosis-secondary" onClick={() => setRestart(true)}>현재 진단 다시 시작</button>
    </div>}
    {ready && restart && <section className="paper diagnosis-card" aria-labelledby="restart-title">
      <h2 id="restart-title" tabIndex={-1}>현재 진단을 다시 시작할까요?</h2>
      {record.scope.trim() && <p>점검 범위 · <strong>{record.scope}</strong></p>}
      <p>현재 답변과 확인 근거, 메모, 기준일을 초기화합니다. 저장한 기준 점수와 재진단 점수, 개선과제는 계속 볼 수 있습니다.</p>
      <div className="diagnosis-actions">
        <button type="button" className="diagnosis-primary" onClick={confirmRestart}>초기화하고 시작</button>
        <button type="button" className="diagnosis-secondary" onClick={cancelRestart}>취소</button>
      </div>
      {restartError && <p role="alert">{restartError}</p>}
    </section>}
    {!restart && view === 'scope' && <section className="paper diagnosis-card" aria-labelledby="assessment-step"><h2 id="assessment-step" tabIndex={-1}>무엇을 점검할까요?</h2>
      <p className="basis-inline"><BasisLink section="questions">왜 범위마다 18문항인가요?</BasisLink> · <BasisLink section="question-map">문항별 근거 보기</BasisLink></p>
      <fieldset className="assessment-fieldset" disabled={!ready}>
        <legend className="visually-hidden">점검 범위</legend>
        <div className="assessment-choices diagnosis-scopes">
          {assessmentTemplates.map(({id, label}) => <button type="button" key={id} aria-pressed={!record.custom && record.template === id}
            onClick={() => selectTemplate(id, label)}>{label}</button>)}
          <button type="button" aria-expanded={customScope} aria-controls="custom-scope"
            onClick={() => {
              if (!record.custom) selectTemplate(record.template || 'general', '', true);
              else setCustomScope(!customScope);
            }}>직접 입력</button>
          {hasLegacy && record.template && <button type="button" onClick={() => selectTemplate('', '')}>기존 공통 진단 열기</button>}
        </div>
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
        {record.scope && !customScope && <p className="assessment-hint">선택한 범위 · {record.scope}</p>}
      </fieldset>
      <div className="diagnosis-actions">
        <button className="diagnosis-primary" disabled={!ready || !record.scope.trim()}
          onClick={() => nextUnanswered < 0 ? open('result') : open('questions',nextUnanswered)}>
          {nextUnanswered < 0 ? '저장된 결과 보기' : answered ? '이어서 답하기' : '첫 문항 시작'}
        </button>
        {answered > 0 && nextUnanswered >= 0 && <button className="diagnosis-secondary" onClick={() => open('result')}>현재 결과 보기</button>}
      </div>
      <details className="diagnosis-extra"><summary>기준일 · 선택</summary>
        <label className="note assessment-date">기준일<input disabled={!ready} type="date" value={record.date} onChange={e => update({...record,date:e.target.value})}/></label>
      </details>
      <p className="assessment-save" role="status">{status}</p>
    </section>}
    {!restart && view === 'questions' && current && <section className="paper diagnosis-card" aria-labelledby="assessment-step">
      <div className="diagnosis-question-meta">
        <strong>{record.scope || '저장된 진단'} · {current.area}</strong><span>{questionIndex + 1}/{result.size}번</span>
      </div>
      <progress className="diagnosis-progress" aria-label="답한 문항 수" value={answered} max={result.size} />
      <p className="diagnosis-progress-text">{answered}/{result.size}문항 응답</p>
      {(() => {
        const {id, question, check, example, sources} = current;
        const selected = record.answers[id] || '';
        const checks = record.evidenceChecks[id] || [];
        const memo = record.evidence[id] || '';
        const hasEvidence = checks.length > 0 || Boolean(memo.trim());
        const state = selected === '2' && !hasEvidence ? 'waiting' : responseStates[selected] || 'empty';
        const reviewing = reviewQueue.length > 0;
        const last = reviewing ? reviewQueue.length === 1 : questionIndex === result.size - 1;
        const advance = () => reviewing ? reviewPending(reviewQueue.slice(1)) : last ? open('result') : open('questions',questionIndex+1);
        return <div className="diagnosis-question" key={id} data-state={state}>
          {reviewing && <p className="assessment-hint">확인할 문항 {reviewQueue.length}개 남음</p>}
          <h2 id="assessment-step" tabIndex={-1}>{question}</h2>
          <fieldset className="assessment-fieldset" disabled={!ready} aria-labelledby="assessment-step">
            <div className="assessment-choices assessment-ratings diagnosis-answers">
              {answerChoices.map(([value,label]) => <button type="button" key={value} data-answer={value} aria-pressed={selected === value}
                onClick={() => update({...record,answers:{...record.answers,[id]:value}})}>{label}</button>)}
            </div>
          </fieldset>
          {['1','2'].includes(selected) && <details key={selected} className="assessment-evidence diagnosis-extra" open={selected === '2' || undefined}>
            <summary>{selected === '2' ? '어떤 자료나 기록을 확인했나요?' : '확인한 근거 추가 · 선택'}</summary>
            <fieldset className="assessment-fieldset assessment-checks" aria-label="확인한 근거" disabled={!ready}>
              {Object.entries(sources).map(([key,label]) => <label key={key}>
                <input type="checkbox" checked={checks.includes(key)} onChange={e => update({...record,evidenceChecks:{
                  ...record.evidenceChecks,[id]:e.target.checked ? [...checks,key] : checks.filter(value => value !== key),
                }})}/><span>{label}</span>
              </label>)}
            </fieldset>
            {selected === '2' && !hasEvidence && <div className="assessment-defer">
              <p className="assessment-hint">지금 자료가 없으면 답변을 남겨 두고 나중에 근거를 확인할 수 있어요.</p>
              <button type="button" className="diagnosis-secondary" onClick={advance}>근거는 나중에 확인</button>
            </div>}
          </details>}
          <QuestionBasis template={record.template} id={id} />
          <details className="assessment-guide"><summary>질문이 헷갈려요</summary><p>{check}</p>
            {example && <p><strong>가상 예시</strong> · {example}</p>}
          </details>
          {selected && selected !== 'unknown' && <details className="assessment-memo">
            <summary>{memo.trim() ? '저장된 메모 보기·수정' : '메모 추가 · 선택'}</summary>
            <label className="note">문항 메모
              <input disabled={!ready} maxLength={300} value={memo} placeholder="예) 확인한 문서명 또는 관찰한 내용"
                onChange={e => update({...record,evidence:{...record.evidence,[id]:e.target.value}})}/>
            </label>
          </details>}
          <div className="diagnosis-actions diagnosis-question-nav">
            <button className="diagnosis-secondary" onClick={() => reviewing ? open('result') : questionIndex === 0 ? open('scope') : open('questions',questionIndex-1)}>
              {reviewing ? '결과로 돌아가기' : questionIndex === 0 ? '범위 선택으로' : '이전 문항'}
            </button>
            <button className="diagnosis-primary" disabled={!selected} onClick={advance}>
              {last ? '결과와 할 일 보기' : reviewing ? '다음 확인 문항' : '다음 문항'}
            </button>
          </div>
        </div>;
      })()}
      <div className="diagnosis-utility">
        {answered > 0 && <button className="diagnosis-secondary" onClick={() => open('result')}>여기까지 결과 보기</button>}
        <span role="status">{status}</span>
      </div>
    </section>}
    {!restart && view === 'result' && <section className="paper diagnosis-card" id="assessment-results" aria-labelledby="assessment-step"><h2 id="assessment-step" tabIndex={-1}>결과와 할 일</h2>
      <p className="diagnosis-result-scope">{record.scope || '점검 범위 미선택'}</p>
      <div className="diagnosis-review-status">
        <div><strong>{answered}/{result.size}문항 응답</strong>
          <span>{result.pending.length ? `${result.pending.length}개 확인 필요` : '평가 완료'}</span></div>
        {result.pending.length > 0 && record.scope.trim() && <button type="button" className="diagnosis-primary"
          onClick={() => reviewPending(result.pending.map(item => item.id))}>확인 필요한 {result.pending.length}개만 보기</button>}
      </div>
      <ScoreStatus result={result} openQuestion={openQuestion} />
      {record.scope.trim() && answered > 0 && <div className="diagnosis-next-step">
        <Link className="cta" href="/improvement/">개선 체크리스트 열기 <span aria-hidden="true">→</span></Link>
        <span>{result.total === null ? '지금까지 답한 항목으로 먼저 확인할 일을 볼 수 있어요.' : '이번 점수와 답변에 맞는 개선할 일을 바로 볼 수 있어요.'}</span>
      </div>}
      {answered > 0 && <PriorityChecks items={priorityChecks(record, result)} openQuestion={openQuestion} />}
      {status.includes('안전 열매') && <p className="fruit-earned" role="status">{status}</p>}
      {followUpItems.length > 0 && <details className="diagnosis-extra">
        <summary>개선할 일 미리 보기 · {followUpItems.length}개</summary>
        <FollowUp items={followUpItems} template={record.template} savedCases={savedCases} scope={record.scope.trim()} ready={ready} addCase={addCase} notice={followUpNotice}
          openQuestion={openQuestion} chooseScope={() => open('scope')} />
      </details>}
      {!followUpItems.length && result.total === null && <p>응답을 선택하면 보완할 항목과 확인할 근거가 여기에 나타납니다.</p>}
      {!followUpItems.length && result.total === 100 && <p>이번 진단의 모든 문항에서 실행과 근거를 확인했습니다. 점수와 문항별 응답에서 기록을 다시 볼 수 있습니다.</p>}
      <div className="diagnosis-actions">
        <button className="diagnosis-secondary" onClick={() => open('scope')}>점검 범위 변경</button>
      </div>
      <details className="diagnosis-extra"><summary>점수와 문항별 응답 보기</summary>
      <div className="assessment-grid">{result.rows.map(row => <article key={row.id} className="assessment-card">
        <h3>{row.name}</h3><p><strong>{row.status}</strong> · {row.assessed}/{row.items.length}항목 평가</p>
        {row.score !== null && <div className="assessment-score-line"><meter min="0" max="100" value={row.score} aria-label={row.name+' 점수'} /><strong>{row.score}/100</strong></div>}
        {row.missingEvidence > 0 && <p>2점 선택 중 확인 근거가 빠진 항목 {row.missingEvidence}개</p>}
        {row.score === null && <p>미평가 항목을 확인하면 이 영역의 점수가 표시됩니다.</p>}
        <ol className="diagnosis-review-list">{row.items.map((item,i) => {
          const id = `${row.id}-${i}`;
          return <li key={id}><button className="diagnosis-secondary" onClick={() => openQuestion(id)}>{i+1}. {item.question} · {answerLabels[record.answers[id]] || '미응답'}</button></li>;
        })}</ol>
      </article>)}</div>
      <div className="actions"><Link className="cta" href="/improvement/">목표 설정과 개선 체크리스트</Link><button onClick={copy}>결과 복사</button><button onClick={download}>결과 내려받기</button><Link href="/dashboard/#transfer-records">전체 기록 파일로 보관</Link></div>
      <p role="status">{copyStatus}</p>
      <details open={copyStatus.startsWith('자동 복사') || undefined}><summary>결과 텍스트 보기</summary><textarea className="assessment-report" aria-label="진단 결과 텍스트" readOnly value={report} /></details>
      </details>
      <p className="assessment-hint"><BasisLink section="question-map">전체 문항과 서브노트 대조표</BasisLink></p>
    </section>}
  </main>;
}
