'use client';

import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import { fruitNotice, recordFruits } from '../../lib/rewards.mjs';
import { useEffect, useState } from 'react';
import { assessmentDomains, assessmentKey, decodeAssessment, domains } from '../../lib/assessment.mjs';
import { caseKey, caseProgress, caseReport, caseSteps, decodeCase, diagnosisContext, hasVerification, listCases, makeCase } from '../../lib/cases.mjs';
import { readRecords, saveRecord } from '../../lib/records.mjs';
import QuickCase from './quick-case';
import SavedCases from './saved-cases';
import CaseStatus from './case-status';
import { BasisLink } from '../basis-links';

const caseExamples = [
  {title:'시설 점검 후속조치 누락', description:'점검에서 발견한 문제를 누가 처리할지 정해지지 않았어요.'},
  {title:'비상훈련 연락 누락', description:'훈련 중 일부 부서가 상황을 전달받았는지 확인되지 않았어요.'},
  {title:'정비 후 복구 확인 누락', description:'정비는 끝났지만 설비의 복구 상태를 확인한 기록이 없어요.'},
];
const stepLabels = ['문제 파악', '조치 계획', '효과 확인'];

function sourceLabel(source, record) {
  return (record ? assessmentDomains(record) : domains).find(domain => domain.id === source)?.name;
}

function nextIncompleteStep(record) {
  if (record.focus) return 0;
  const index = caseProgress(record).steps.findIndex(item => item.answered < item.size);
  return index < 0 ? caseSteps.length - 1 : index;
}

export default function Workspace() {
  const [cases, setCases] = useState([]);
  const [active, setActive] = useState(null);
  const [launchSource, setLaunchSource] = useState('');
  const [requestedScope, setRequestedScope] = useState('');
  const [titleMode, setTitleMode] = useState('');
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState('');
  const [ready, setReady] = useState(false);
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    function load() {
      const entries = readRecords().entries;
      const params = new URLSearchParams(window.location.search);
      setCases(listCases(entries));
      const record = params.has('case') ? decodeCase(entries[caseKey(params.get('case'))], params.get('case')) : null;
      setActive(record);
      setLaunchSource(params.get('from') || '');
      setRequestedScope(params.has('from') ? decodeAssessment(entries[assessmentKey]).scope : '');
      setTitleMode(params.has('from') ? 'custom' : '');
      setStep(record ? nextIncompleteStep(record) : 0);
      setShowReport(false);
      setReady(true);
    }
    load();
    window.addEventListener('popstate', load);
    return () => window.removeEventListener('popstate', load);
  }, []);

  function openCase(record) {
    window.history.pushState(null, '', `?case=${record.id}`);
    setActive(record);
    setStep(nextIncompleteStep(record));
    setShowReport(false);
    setNotice('');
    requestAnimationFrame(() => document.getElementById('task-detail-title')?.focus());
  }

  function create(event) {
    event.preventDefault();
    const scope = (titleMode === 'custom' ? requestedScope : titleMode).trim();
    if (!scope) return;
    try {
      const id = crypto.randomUUID().replaceAll('-', '');
      const assessment = decodeAssessment(readRecords().entries[assessmentKey]);
      const record = makeCase(id, launchSource, new Date().toISOString(), scope, diagnosisContext(assessment, launchSource), assessment.template);
      saveRecord(caseKey(id), JSON.stringify(record));
      setCases(listCases(readRecords().entries));
      setRequestedScope('');
      setTitleMode('');
      setLaunchSource('');
      openCase(record);
    } catch {
      setNotice('사례를 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
    }
  }

  function update(field, value) {
    const timestamp = new Date().toISOString();
    const next = field === 'actionDone'
      ? {...active, updatedAt:timestamp, actionDone:value, values:value ? active.values : {...active.values,outcome:''}}
      : {...active, updatedAt:timestamp, values:{...active.values, [field]:value}};
    if (next.focus && (field === 'verificationChecks' || field === 'verificationEvidence') && !hasVerification(next)) {
      next.values.outcome = '';
    }
    setActive(next);
    try {
      const rewards = [];
      if (next.focus && next.kind === 'action' && next.actionDone && next.values.action?.trim() &&
          !(active.actionDone && active.values.action?.trim())) rewards.push({kind:'action',ref:next.id});
      if (caseProgress(next).complete && !caseProgress(active).complete) rewards.push({kind:'check',ref:next.id});
      const fruit = saveRecord(caseKey(next.id), JSON.stringify(next), entries => recordFruits(entries, rewards));
      setCases(listCases(readRecords().entries));
      setNotice(['저장됨', fruitNotice(fruit)].filter(Boolean).join(' · '));
    } catch {
      setNotice('브라우저에 저장하지 못했습니다. 화면을 닫기 전에 결과를 복사하세요.');
    }
  }

  function showCases() {
    window.history.pushState(null, '', '/workspace/');
    setActive(null);
    setNotice('');
    setLaunchSource('');
    setRequestedScope('');
    setTitleMode('');
    requestAnimationFrame(() => document.getElementById('saved-cases-title')?.focus());
  }

  async function copyReport() {
    setShowReport(true);
    try {
      await navigator.clipboard.writeText(caseReport(active, sourceLabel(active.source, active)));
      setNotice('개선과제 기록을 복사했습니다.');
    } catch {
      setNotice('아래 결과 텍스트를 선택해 복사하세요.');
    }
  }

  if (!active) return <main className="shell">
    <IllustratedHeader theme="work"><h1>개선과제</h1>
      {sourceLabel(launchSource) && <p>안전진단에서 선택한 영역 · {sourceLabel(launchSource)}</p>}
    </IllustratedHeader>
    <SavedCases cases={cases} ready={ready} openCase={openCase} />
    <details className="paper new-task" open={launchSource ? true : undefined}><summary>새 개선과제 만들기</summary>
      <p>현장에서 겪은 문제와 비슷한 예시를 고르거나 제목을 직접 입력하세요.</p>
      <p className="basis-inline"><BasisLink section="actions">개선과제 작성의 교재 근거</BasisLink></p>
      <form onSubmit={create}>
        <fieldset className="assessment-fieldset" disabled={!ready}>
          <legend>현장 문제 예시</legend>
          <div className="assessment-choices case-example-choices">
            {caseExamples.map(({title, description}) => <button type="button" key={title}
              aria-pressed={titleMode === title} onClick={() => setTitleMode(title)}>
              <strong>{title}</strong><span>{description}</span>
            </button>)}
          </div>
          <button className="diagnosis-secondary" type="button" aria-expanded={titleMode === 'custom'} aria-controls="case-custom-title"
            onClick={() => setTitleMode(titleMode === 'custom' ? '' : 'custom')}>다른 문제 직접 입력</button>
          <div id="case-custom-title" hidden={titleMode !== 'custom'}>
            <label className="note">개선할 문제 제목<input required={titleMode === 'custom'} maxLength={100} value={requestedScope}
              onChange={e => setRequestedScope(e.target.value)} placeholder="예) 야간 교대 때 점검 결과가 전달되지 않음" /></label>
          </div>
        </fieldset>
        <p className="assessment-hint">다음 화면에서 문제를 확인하고, 조치를 정한 뒤 효과를 기록합니다.</p>
        <button className="diagnosis-primary" disabled={!ready || !(titleMode === 'custom' ? requestedScope.trim() : titleMode)}>개선 기록 시작하기</button>
      </form>
      <p role="status">{notice}</p>
    </details>
  </main>;

  if (active.focus) return <QuickCase record={active} area={sourceLabel(active.source, active)} update={update} showCases={showCases} notice={notice} />;

  const current = caseSteps[step];
  const progress = caseProgress(active);
  return <main className="shell">
    <section className="paper task-summary">
      <button type="button" className="diagnosis-secondary" onClick={showCases}>← 과제 목록</button>
      <CaseStatus record={active} /><h1 id="task-detail-title" tabIndex={-1}>{active.scope}</h1>
      {active.values.action && <p><strong>개선 조치</strong> · {active.values.action}</p>}
      <p className="task-meta"><span>담당 {active.values.owner?.trim() || '미정'}</span><span>확인 {active.values.due || '미정'}</span></p>
      {sourceLabel(active.source, active) && <p>안전진단에서 선택한 영역 · {sourceLabel(active.source, active)}</p>}
    </section>
    {active.context && <details className="paper"><summary>사례를 시작할 때의 안전진단 근거</summary>
      <p>진단 기준일 {active.context.date || '미입력'}</p>
      <ul>{active.context.items.map(item => <li key={item.question}>
        {item.question} <strong>{item.rating}</strong>{item.evidence && <p>확인 근거 · {item.evidence}</p>}
      </li>)}</ul>
    </details>}
    <nav aria-label="개선과제 단계" className="case-steps">{caseSteps.map((item, index) =>
      <button key={item.id} aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>
        {index + 1}. {stepLabels[index]} <small>{progress.steps[index].answered}/{progress.steps[index].size} 작성</small>
      </button>)}</nav>
    <section className="paper"><h2>{current.title}</h2>
      <details className="case-guide"><summary>관련 서브노트 참고 · 제{current.chapter}장</summary>
        <p>{current.guide}</p>
        <Link href={`/chapters/${current.chapter}/#${current.anchor}`} target="_blank" rel="noopener">관련 서브노트 새 창에서 열기</Link>
      </details>
      {current.fields.map(field => <label className="note" key={field.id}>{field.label}
        {field.hint && <small className="case-hint">{field.hint}</small>}
        {field.options ? <select value={active.values[field.id] || ''} onChange={e => update(field.id,e.target.value)}>
          <option value="">선택하세요</option>
          {field.options.map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select> : field.type === 'date'
          ? <input key={active.id} type="date" defaultValue={active.values[field.id] || ''} onInput={e => update(field.id,e.currentTarget.value)} />
          : field.short
          ? <input maxLength={1200} value={active.values[field.id] || ''} onChange={e => update(field.id,e.target.value)} />
          : <textarea rows={3} maxLength={1200} value={active.values[field.id] || ''} onChange={e => update(field.id,e.target.value)} />}
      </label>)}
      <div className="actions">
        {step > 0 && <button onClick={() => setStep(step - 1)}>이전 단계</button>}
        {step < caseSteps.length - 1 ? <button onClick={() => setStep(step + 1)}>다음 단계</button>
          : <a href="#case-result">개선과제 기록 보기</a>}
      </div>
    </section>
    <section className="paper" id="case-result"><h2>개선과제 기록</h2>
      <p><strong>상태</strong> {progress.status}</p>
      <dl className="case-summary">{[['기대 행동','expected'],['관찰된 격차의 근거','observed'],['개선과제','action'],['담당 역할','owner'],['확인 예정일','due'],['효과 확인 기준','check'],['후속 확인 결과','verificationEvidence']].map(([label,key]) =>
        <div key={key}><dt>{label}</dt><dd>{active.values[key]?.trim() || '미입력'}</dd></div>)}</dl>
      <div className="actions"><button onClick={copyReport}>기록 텍스트 복사</button>
        <button onClick={() => setShowReport(!showReport)}>{showReport ? '텍스트 접기' : '전체 기록 보기'}</button>
        <Link href="/dashboard/#transfer-records">전체 기록 파일로 보관</Link></div>
      <p role="status">{notice}</p>
      {showReport && <textarea className="assessment-report" aria-label="개선과제 기록 텍스트" readOnly value={caseReport(active, sourceLabel(active.source, active))}/>}
    </section>
  </main>;
}
