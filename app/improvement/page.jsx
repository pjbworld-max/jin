'use client';

import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import {useEffect, useState} from 'react';
import {assess, assessmentKey, assessmentTemplateLabel, blankAssessment, decodeAssessment} from '../../lib/assessment.mjs';
import ScoreStatus from '../assessment/score-status';
import {ScoreLevelBadge, ScoreLevelScale} from '../assessment/score-level';
import {actionHorizons, actionStatuses, captureDiagnosis, decodeImprovement, emptyImprovement, improvementKey, lessons, normalizeChecklistItem, summarizeImprovement} from '../../lib/improvement.mjs';
import {readRecords, saveRecord} from '../../lib/records.mjs';
import {caseProgress, listCases} from '../../lib/cases.mjs';
import {fieldMeasure} from '../../lib/follow-up.mjs';
import {fruitNotice, recordFruits} from '../../lib/rewards.mjs';
import DiagnosisChanges from './diagnosis-changes';
import { BasisLink, NoteReference } from '../basis-links';

function ActionTiming({ name, item, onChange }) {
  const horizon = actionHorizons.find(option => option.id === item.horizon);
  const change = patch => onChange({...item, ...patch});
  return <>
    <fieldset className="action-horizon">
      <legend>조치 기간</legend>
      <div className="action-horizon-options">{actionHorizons.map(option =>
        <label key={option.id}>
          <input type="radio" name={`horizon-${name}`} checked={option.id === item.horizon}
            onChange={() => change({horizon:option.id})} /> {option.label}
        </label>)}</div>
      <small>{horizon?.guide ?? '30일 이내 · 31~90일 · 91일 이상 중 예상 기간을 선택하세요.'}</small>
    </fieldset>
    <div className="action-timing-fields">
      <label className="note">진행 상태
        <select value={item.status} onChange={event => change({status:event.target.value})}>
          {actionStatuses.map(option => <option key={option.id} value={option.id}
            disabled={option.id === 'done' && !item.evidence.trim()}>{option.label}</option>)}
        </select>
      </label>
      <label className="note">완료 목표일
        <input type="date" value={item.due} onChange={event => change({due:event.target.value})}
          onBlur={event => {
            if (event.target.value !== item.due) change({due:event.target.value});
          }} />
      </label>
    </div>
    {!item.done && (item.horizon === 'medium' || item.horizon === 'long') &&
      <label className="note">다음 중간 단계
        <input maxLength={300} value={item.milestone} onChange={event => change({milestone:event.target.value})}
          placeholder="예) 다음 훈련 전까지 부서별 역할 초안 검토" />
      </label>}
  </>;
}

export default function Improvement() {
  const [plan, setPlan] = useState(emptyImprovement);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const [checklistNotice, setChecklistNotice] = useState('');
  const [target, setTarget] = useState('');
  const [cases, setCases] = useState([]);
  const [current, setCurrent] = useState(blankAssessment);
  const result = summarizeImprovement(plan);
  const currentResult = assess(current);
  const baselineTemplate = plan.baseline ? assessmentTemplateLabel(plan.baseline) : '';
  const showBaselineTemplate = plan.baseline && baselineTemplate !== plan.baseline.scope.trim();
  const sameScope = !plan.baseline || (plan.baseline.scope.trim() === current.scope.trim() && plan.baseline.template === current.template);
  const canCapture = ready && current.scope.trim() && currentResult.total !== null && sameScope;

  useEffect(() => {
    const {entries} = readRecords();
    const stored = decodeImprovement(entries[improvementKey]);
    setCurrent(decodeAssessment(entries[assessmentKey]));
    setCases(listCases(entries).filter(record => record.focus && record.kind === 'action'));
    setPlan(stored);
    setTarget(stored.target ?? '');
    setReady(true);
  }, []);

  function update(next, message, rewards) {
    const showNotice = rewards ? setChecklistNotice : setNotice;
    try {
      const fruit = saveRecord(improvementKey, JSON.stringify(next), entries => recordFruits(entries, rewards ?? []));
      setPlan(next);
      showNotice([message, fruitNotice(fruit)].filter(Boolean).join(' '));
    } catch {
      showNotice('저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
    }
  }

  function capture() {
    try {
      const current = decodeAssessment(readRecords().entries[assessmentKey]);
      const next = captureDiagnosis(plan, current);
      update(next, plan.baseline ? '재진단 결과를 저장했습니다.' : '기준 진단을 저장했습니다.');
      setTarget(next.target);
    } catch (error) { setNotice(error.message); }
  }

  function setItem(id, item) {
    const normalized = normalizeChecklistItem(item);
    const checklist = {...plan.checklist, [id]:normalized};
    const previous = plan.checklist[id];
    const rewards = [];
    if (normalized.done && !previous?.done) rewards.push({kind:'action', ref:id});
    if (normalized.done && normalized.effect.trim() && !previous?.effect.trim()) rewards.push({kind:'check', ref:id});
    update({...plan, checklist}, '체크리스트를 저장했습니다.', rewards);
  }

  const trackedCases = plan.baseline ? cases.filter(record => record.scope === plan.baseline.scope.trim() && record.template === plan.baseline.template) : cases;
  return <main className="shell">
    <IllustratedHeader theme="checklist"><p>안전나침반</p><h1>개선 목표와 체크리스트</h1>
      <p>첫 진단을 기준으로 목표를 세우고, 현장에서 확인한 조치와 재진단 결과를 남겨 보세요.</p></IllustratedHeader>
    <section className="paper" id="diagnosis-comparison"><h2>내 진단 점수의 변화</h2>
      <p className="basis-inline"><BasisLink section="recheck">목표 점수·조치 기간·재진단의 설계 근거</BasisLink></p>
      <div className="comparison-current">
        <div className="current-level-card"><span>현재 수준 점수</span>
          <strong>{currentResult.total !== null ? `${currentResult.total}/100` : current.scope.trim() ? '평가 중' : '진단 전'}</strong>
          <ScoreLevelBadge score={currentResult.total} />
          {current.scope.trim() && <small>{current.scope}</small>}
        </div>
        <div className="comparison-next">
          {ready && <p>{!current.scope.trim() ? '자가진단에서 점검 범위를 선택하세요.' :
            !sameScope ? <>재진단을 비교하려면 자가진단에서 <strong>{plan.baseline.scope}</strong> 범위를 선택하세요.
              {showBaselineTemplate && <> 문항 양식은 <strong>{baselineTemplate}</strong>입니다.</>}</> :
            currentResult.total === null ? '모든 문항을 평가하면 점수를 비교 기록에 저장할 수 있습니다.' :
            plan.baseline ? '조치 후 다시 평가한 점수를 비교 기록에 저장하세요.' : '현재 점수를 첫 진단으로 저장하면 개선 목표를 세울 수 있습니다.'}</p>}
          <div className="actions"><Link className="cta" href={current.scope.trim() && sameScope ? '/assessment/#resume' : '/assessment/'}>
            {!current.scope.trim() ? '점검 범위 선택하기' : !sameScope ? '자가진단에서 범위 선택' : '자가진단 열기'}</Link>
            {plan.baseline && sameScope && current.scope.trim() && <Link href="/assessment/#restart">같은 범위로 다시 진단</Link>}
            {canCapture && <button className="diagnosis-primary" onClick={capture}>{plan.baseline ? '재진단 점수로 저장' : '기준 점수로 저장'}</button>}</div>
        </div>
      </div>
      {ready && currentResult.total === null && current.scope.trim() && <ScoreStatus result={currentResult} />}
      {currentResult.total !== null && <details className="current-level-details"><summary>개선 단계별 점수 기준</summary><ScoreLevelScale score={currentResult.total} /></details>}
      {plan.baseline && <section className="comparison-plan" aria-labelledby="comparison-plan-title">
        <h3 id="comparison-plan-title">저장된 개선 목표</h3>
        <p className="comparison-scope-note">점검 범위 <strong>{plan.baseline.scope}</strong>{showBaselineTemplate && <> · 문항 양식 {baselineTemplate}</>}</p>
        <div className="score-strip comparison-plan-scores">
          <div><span>목표 점수</span><strong>{plan.target}점</strong></div>
          <div><span>재진단 점수</span><strong>{result.recent ?? '등록 전'}</strong><ScoreLevelBadge score={result.recent} /></div>
          <div><span>첫 진단 대비</span><strong>{result.change === null ? '비교 대기' : (result.change > 0 ? '+' : '') + result.change + '점'}</strong></div>
        </div>
        <details className="current-level-details"><summary>첫 진단 기록 보기</summary>
        <p><strong>첫 진단 점수 {result.baseline}/100</strong> <ScoreLevelBadge score={result.baseline} /></p>
        <p>첫 진단일 {plan.baseline.date || '미입력'}{plan.recent && ` · 저장한 재진단일 ${plan.recent.date || '미입력'}`}</p>
        </details>
      {result.achieved !== null && <p><strong>{result.achieved ? '자가진단 목표 도달' : '목표까지 ' + (plan.target - result.recent) + '점'}</strong> · 마지막으로 저장한 재진단 기준</p>}
      <form className="target-form" onSubmit={e => {
        e.preventDefault();
        update({...plan,target:Number(target)}, '목표 점수를 저장했습니다.');
      }}>
        <label htmlFor="improvement-target">목표 점수 수정</label>
        <div className="target-form-controls">
          <input id="improvement-target" type="number" required min={result.baseline} max={100} step={1} value={target}
            aria-describedby="improvement-target-range" onChange={e => setTarget(e.target.value)} />
          <button type="submit">목표 저장</button>
        </div>
        <small id="improvement-target-range">설정 범위 {result.baseline}~100점</small>
      </form>
      <DiagnosisChanges baseline={plan.baseline} recent={plan.recent} canOpenQuestion={sameScope} />
      </section>}
      <p role="status">{notice}</p>
    </section>
    {trackedCases.length > 0 && <section className="paper"><h2>현장 조치와 효과 확인</h2>
      <p>{plan.baseline ? `점검 범위 · ${plan.baseline.scope}` : '진단에서 등록한 개선과제별 기록입니다.'}</p>
      <ul className="field-measure-list">
        {trackedCases.map(record => {
          const {label,before,after} = fieldMeasure(record.values);
          return <li key={record.id}>
            <Link href={`/workspace/?case=${record.id}`}>{record.values.action || '개선과제 보기'}</Link>
            <span>{caseProgress(record).status}</span>
            {(before || after) && <p><strong>{label}</strong> · {before || '미입력'} → {after || '미입력'}</p>}
          </li>;
        })}
      </ul>
    </section>}
    <section className="paper" id="improvement-checklist"><h2>개선 체크리스트</h2>
      <p className="basis-inline"><NoteReference reference="plan" /> · <NoteReference reference="action" /></p>
      <p role="status" className={checklistNotice.includes('안전 열매') ? 'fruit-earned' : undefined} hidden={!checklistNotice}>{checklistNotice}</p>
      {ready && !plan.baseline && <p>자가진단 결과를 기준 점수로 저장하면 점검 범위에 맞는 체크리스트가 표시됩니다. <a href="#diagnosis-comparison">기준 점수 확인하기</a></p>}
      {plan.baseline && <>
      <p>개선계획 범위 · <strong>{plan.baseline.scope}</strong></p>
      <p>조치 완료 {result.done}/{result.rows.length}개 · 후속 확인 기록 {Object.values(plan.checklist).filter(item => item.done && item.effect?.trim()).length}개</p>
      <ul className="action-period-summary" aria-label="기간별 개선조치 현황">
        {actionHorizons.map(({id,label}) => {
          const scheduled = Object.values(plan.checklist).filter(item => item.horizon === id);
          return <li key={id}><strong>{label}</strong> {scheduled.filter(item => item.done).length}/{scheduled.length}개 완료</li>;
        })}
      </ul>
      <div className="improvement-list">{result.rows.map(row => {
        const item = plan.checklist[row.id] ?? normalizeChecklistItem();
        return <article className="assessment-card" key={row.id}>
          <h3>{row.name}</h3><p>기준 {row.score}/100{row.recentScore !== null && ` → 재진단 ${row.recentScore}/100`} · {row.status}</p>
          <p><strong>{row.score === 100 ? '유지할 점' : '먼저 해볼 일'}</strong> {row.action}</p>
          {row.focus.length > 0 && <details><summary>보완할 문항 {row.focus.length}개</summary><ul>{row.focus.map(question => <li key={question}>{question}</li>)}</ul></details>}
          <details><summary>교훈과 참고할 장</summary><p>{lessons[row.id]}</p>
            {row.follow.map(n => <Link className="follow-link" key={n} href={`/chapters/${n}/`}>제{n}장</Link>)}
          </details>
          <ActionTiming name={row.id} item={item} onChange={next => setItem(row.id, next)} />
          <label className="note">{row.name} 조치 기록
            <textarea rows={2} maxLength={500} value={item.evidence} onChange={e => setItem(row.id,{...item,evidence:e.target.value})}
              placeholder="예) 실제로 실행한 조치를 한 줄로 적으세요." />
          </label>
          {!item.evidence.trim() && <small className="action-done-hint">실행한 조치를 기록하면 ‘조치 완료’를 선택할 수 있습니다.</small>}
          {item.done && <label className="note">{row.name} 효과 확인 기록
            <textarea rows={2} maxLength={500} value={item.effect} onChange={e => setItem(row.id,{...item,effect:e.target.value})}
              placeholder="예) 조치 뒤 다시 점검해 달라진 점이나 남은 문제를 적으세요." />
          </label>}
        </article>;
      })}</div>
      </>}
    </section>
    <p><Link href="/workspace/">개선과제를 자세히 작성하기</Link> · <Link href="/dashboard/">내 기록 보기</Link></p>
  </main>;
}
