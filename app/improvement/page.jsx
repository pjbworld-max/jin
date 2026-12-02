'use client';

import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import {useEffect, useState} from 'react';
import {assess, assessmentKey, blankAssessment, decodeAssessment, hasAssessmentInput} from '../../lib/assessment.mjs';
import {ScoreLevelBadge} from '../assessment/score-level';
import {actionHorizons, actionStatuses, emptyImprovement, improvementFor, improvementScopeKey, lessons, linkStoredDiagnosis, normalizeChecklistItem, summarizeImprovement} from '../../lib/improvement.mjs';
import {readRecords, saveRecord, writeRecords} from '../../lib/records.mjs';
import {caseKey, listCases, makeFollowUpCase} from '../../lib/cases.mjs';
import {followUps} from '../../lib/follow-up.mjs';
import {fruitNotice, recordFruits} from '../../lib/rewards.mjs';
import DiagnosisChanges from './diagnosis-changes';
import { BasisLink } from '../basis-links';
import QuickChecklist from './quick-checklist';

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
  const [current, setCurrent] = useState(blankAssessment);
  const [cases, setCases] = useState([]);
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState('');
  const [notice, setNotice] = useState('');
  const [checklistNotice, setChecklistNotice] = useState('');
  const [showChanges, setShowChanges] = useState(false);
  const result = summarizeImprovement(plan);
  const hasCurrentInput = Boolean(current.scope.trim() && hasAssessmentInput(current));
  const visibleDiagnosis = hasCurrentInput ? current : plan.recent ?? plan.baseline ?? current;
  const score = assess(visibleDiagnosis);
  const items = followUps(visibleDiagnosis);
  const scope = visibleDiagnosis.scope.trim();
  const latestScore = score.total ?? score.scoredOnly;
  const changeText = result.change === null ? '' : `${result.change > 0 ? '+' : ''}${result.change}점`;

  useEffect(() => {
    const data = readRecords();
    let current = decodeAssessment(data.entries[assessmentKey]);
    let pending = data;
    if (current.scope.trim() && assess(current).total !== null) {
      try {
        const entries = {...data.entries};
        current = linkStoredDiagnosis(entries, current);
        const key = improvementScopeKey(current);
        if (entries[assessmentKey] !== data.entries[assessmentKey] || entries[key] !== data.entries[key]) {
          pending = {...data, entries};
          writeRecords(pending);
        }
      } catch {
        setNotice('브라우저에 점수 비교를 저장하지 못했습니다. 현재 점수와 할 일은 확인할 수 있습니다.');
      }
    }
    const plan = improvementFor(pending.entries, current);
    setCurrent(current);
    setPlan(plan);
    setTarget(plan.target ?? '');
    setCases(listCases(pending.entries).filter(record => record.focus));
    setShowChanges(window.location.hash === '#diagnosis-changes');
    setReady(true);
  }, []);

  function updatePlan(values) {
    try {
      const entries = readRecords().entries;
      const anchor = plan.baseline;
      const previous = improvementFor(entries, anchor);
      const updated = {...previous, ...values};
      const rewards = [];
      if (values.checklist) {
        for (const [id, item] of Object.entries(values.checklist)) {
          if (item.done && !previous.checklist[id]?.done) rewards.push({kind:'action', ref:id});
          if (item.done && item.effect.trim() && !previous.checklist[id]?.effect.trim()) rewards.push({kind:'check', ref:id});
        }
      }
      const fruit = saveRecord(improvementScopeKey(anchor), JSON.stringify(updated), records => recordFruits(records, rewards));
      setPlan(updated);
      setNotice(fruitNotice(fruit));
    } catch {
      setNotice('변경 내용을 저장하지 못했습니다.');
    }
  }

  function saveAction(item, done) {
    if (!scope) return;
    try {
      const {entries} = readRecords();
      const existing = listCases(entries).find(record => record.scope === scope && record.template === visibleDiagnosis.template
        && record.focus === item.id && record.kind === item.kind);
      if (existing && (!done || existing.actionDone)) {
        setCases(listCases(entries).filter(record => record.focus));
        return;
      }
      const now = new Date().toISOString();
      const task = existing ?? makeFollowUpCase(crypto.randomUUID().replaceAll('-', ''), now, {...visibleDiagnosis, scope}, item);
      const updated = {...task, updatedAt:now, actionDone:done};
      const fruit = saveRecord(caseKey(updated.id), JSON.stringify(updated), records =>
        done && item.kind === 'action' ? recordFruits(records, [{kind:'action', ref:updated.id}]) : 0);
      setCases(listCases(readRecords().entries).filter(record => record.focus));
      setChecklistNotice([done ? '실행 상태를 저장했습니다.' : '시작 상태를 저장했습니다.', fruitNotice(fruit)].filter(Boolean).join(' '));
    } catch {
      setChecklistNotice('실행 상태를 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
    }
  }

  function setItem(id, item) {
    const checklist = {...plan.checklist, [id]:normalizeChecklistItem(item)};
    updatePlan({checklist});
  }

  const hasChecklist = ready && Boolean(scope) && (hasCurrentInput || Boolean(plan.baseline));
  return <main className="shell">
    <IllustratedHeader theme="checklist"><h1>개선 체크리스트</h1>
      <p>진단 점수와 다음에 할 일을 한 화면에서 확인하세요.</p>
    </IllustratedHeader>
    <section className="paper improvement-score" id="diagnosis-comparison">
      <div className="improvement-score-heading">
        <div>
          <h2>{!hasCurrentInput && plan.baseline ? '최근 완료 점수' : '현재 진단 점수'}</h2>
          {scope && <p>{scope} · {score.assessed}/{score.size}문항 평가{hasCurrentInput && score.total === null && latestScore !== null && ' · 참고 점수'}</p>}
        </div>
        <div className="score-level-number">
          <strong>{latestScore === null ? '—' : latestScore}<small> / 100</small></strong>
          <ScoreLevelBadge score={score.total} />
        </div>
      </div>
      {ready && !hasChecklist && <p>자가진단을 시작하면 응답에 맞는 할 일이 여기에 표시됩니다.</p>}
      {hasCurrentInput && score.total === null && <p>모든 문항을 평가하면 종합 점수와 개선 단계가 표시됩니다.</p>}
      {plan.baseline && <dl className="improvement-score-history">
        <div><dt>첫 진단</dt><dd>{result.baseline}점</dd></div>
        {result.recent !== null && <><div><dt>최근 재진단</dt><dd>{result.recent}점</dd></div>
          <div><dt>첫 진단 대비</dt><dd>{changeText}</dd></div></>}
      </dl>}
      <div className="actions">
        {!hasCurrentInput && !plan.baseline && <Link className="cta" href="/assessment/">자가진단 시작</Link>}
        {hasCurrentInput && score.total === null && <Link className="cta" href={`/assessment/#question-${score.pending[0].id}`}>남은 평가 이어하기</Link>}
        {hasChecklist && current.scope.trim() && <Link href="/assessment/#assessment-results">진단 응답 보기</Link>}
        {hasChecklist && score.total !== null && current.scope.trim() && <Link href="/assessment/#restart">같은 범위로 다시 진단</Link>}
        {hasChecklist && <a href="#improvement-checklist">이번 진단에서 할 일 {items.length}개 ↓</a>}
      </div>
      <p role="status" hidden={!notice}>{notice}</p>
    </section>
    {hasChecklist && <QuickChecklist items={items} scope={scope} template={visibleDiagnosis.template}
      cases={cases} saveAction={saveAction} notice={checklistNotice} />}
    {plan.baseline && <details className="paper improvement-details">
      <summary>목표 점수와 영역별 계획 · 선택 사항</summary>
      <form className="target-form" onSubmit={event => {
        event.preventDefault();
        updatePlan({target:Number(target)});
      }}>
        <label htmlFor="improvement-target">목표 점수 · 선택 사항</label>
        <div className="target-form-controls">
          <input id="improvement-target" type="number" required min={result.baseline} max={100} step={1}
            value={target} onChange={event => setTarget(event.target.value)} />
          <button type="submit">목표 변경</button>
        </div>
      </form>
      <div className="improvement-list">{result.rows.map(row => {
        const item = plan.checklist[row.id] ?? normalizeChecklistItem();
        return <article className="assessment-card" key={row.id}>
          <h3>{row.name}</h3><p>{lessons[row.id]}</p>
          <ActionTiming name={row.id} item={item} onChange={next => setItem(row.id, next)} />
          <label className="note">{row.name} 조치 기록
            <textarea rows={2} maxLength={500} value={item.evidence} onChange={event => setItem(row.id,{...item,evidence:event.target.value})} />
          </label>
          {item.done && <label className="note">{row.name} 효과 확인 기록
            <textarea rows={2} maxLength={500} value={item.effect} onChange={event => setItem(row.id,{...item,effect:event.target.value})} />
          </label>}
        </article>;
      })}</div>
    </details>}
    {plan.recent && <details className="paper improvement-details" id="diagnosis-changes" open={showChanges} onToggle={event => setShowChanges(event.currentTarget.open)}><summary>재진단 문항별 변화 보기</summary>
      <DiagnosisChanges baseline={plan.baseline} recent={plan.recent} canOpenQuestion={current.scope.trim() === scope} />
    </details>}
    <p className="basis-inline"><BasisLink section="recheck">점수·재진단 근거</BasisLink></p>
    <p><Link href="/workspace/#saved-cases">과제 상세·회의 요약</Link> · <Link href="/dashboard/">내 기록 보기</Link></p>
  </main>;
}
