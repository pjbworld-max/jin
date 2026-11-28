'use client';

import Link from 'next/link';
import {useEffect, useState} from 'react';
import {assess, assessmentKey, assessmentTemplateLabel, blankAssessment, decodeAssessment} from '../../lib/assessment.mjs';
import ScoreStatus from '../assessment/score-status';
import {ScoreLevelBadge} from '../assessment/score-level';
import {captureDiagnosis, decodeImprovement, emptyImprovement, improvementKey, lessons, summarizeImprovement} from '../../lib/improvement.mjs';
import {readRecords, saveRecord} from '../../lib/records.mjs';
import {caseProgress, listCases} from '../../lib/cases.mjs';
import {fieldMeasure} from '../../lib/follow-up.mjs';

export default function Improvement() {
  const [plan, setPlan] = useState(emptyImprovement);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const [target, setTarget] = useState('');
  const [cases, setCases] = useState([]);
  const [current, setCurrent] = useState(blankAssessment);
  const result = summarizeImprovement(plan);
  const currentResult = assess(current);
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

  function update(next, message) {
    try {
      saveRecord(improvementKey, JSON.stringify(next));
      setPlan(next);
      setNotice(message);
    } catch {
      setNotice('저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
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
    const checklist = {...plan.checklist, [id]:{...item, done:item.done && Boolean(item.evidence.trim())}};
    update({...plan, checklist}, '체크리스트를 저장했습니다.');
  }

  const trackedCases = plan.baseline ? cases.filter(record => record.scope === plan.baseline.scope.trim() && record.template === plan.baseline.template) : cases;
  return <main className="shell">
    <header className="hero compass-header"><p>안전나침반</p><h1>개선 목표와 체크리스트</h1>
      <p>첫 진단을 기준으로 목표를 세우고, 현장에서 확인한 조치와 재진단 결과를 남겨 보세요.</p></header>
    <section className="paper" id="diagnosis-comparison"><h2>내 진단 점수의 변화</h2>
      {ready && <><h3>지금 작성한 자가진단</h3>
        {current.scope.trim() && <p>점검 범위 · {current.scope}</p>}
        <ScoreStatus result={currentResult} />
      </>}
      {plan.baseline && <p>점검 범위 <strong>{plan.baseline.scope}</strong> · 기준일 {plan.baseline.date || '미입력'}{plan.recent && ` · 재진단일 ${plan.recent.date || '미입력'}`}</p>}
      {plan.baseline && <p>문항 양식 · {assessmentTemplateLabel(plan.baseline)}</p>}
      <div className="score-strip">
        <div><span>기준 점수</span><strong>{result.baseline ?? '등록 전'}</strong><ScoreLevelBadge score={result.baseline} /></div>
        <div><span>목표 점수</span><strong>{plan.target ?? '설정 전'}</strong></div>
        <div><span>재진단 점수</span><strong>{result.recent ?? '등록 전'}</strong><ScoreLevelBadge score={result.recent} /></div>
        <div><span>기준 대비</span><strong>{result.change === null ? '비교 대기' : (result.change > 0 ? '+' : '') + result.change + '점'}</strong></div>
      </div>
      {result.achieved !== null && <p><strong>{result.achieved ? '자가진단 목표 도달' : '목표까지 ' + (plan.target - result.recent) + '점'}</strong> · 같은 범위의 자가진단 점수 비교입니다.</p>}
      {ready && <p>{!current.scope.trim() ? '자가진단에서 점검 범위를 선택하세요.' :
        !sameScope ? '비교하려면 자가진단에서 기준 점수와 같은 범위와 문항 양식을 여세요.' :
        currentResult.total === null ? '모든 문항을 평가하면 기준 또는 재진단 점수로 등록할 수 있습니다.' :
        plan.baseline ? '조치 후 갱신한 진단을 재진단 점수로 저장하세요.' : '지금 표시된 종합 점수를 기준으로 저장할 수 있습니다.'}</p>}
      <div className="actions"><Link className="cta" href={current.scope.trim() && sameScope ? '/assessment/#resume' : '/assessment/'}>
        {!current.scope.trim() ? '점검 범위 선택하기' : !sameScope ? '점검 범위 바꾸기' : '자가진단 열기'}</Link>
        {canCapture && <button className="diagnosis-primary" onClick={capture}>{plan.baseline ? '재진단 점수로 저장' : '기준 점수로 저장'}</button>}</div>
      {plan.baseline && <form className="target-form" onSubmit={e => {
        e.preventDefault();
        update({...plan,target:Number(target)}, '목표 점수를 저장했습니다.');
      }}>
        <label className="note">목표 점수<input type="number" required min={result.baseline} max={100} step={1} value={target} onChange={e => setTarget(e.target.value)} /></label>
        <button>목표 저장</button>
      </form>}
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
      {ready && !plan.baseline && <p>자가진단 결과를 기준 점수로 저장하면 점검 범위에 맞는 체크리스트가 표시됩니다. <a href="#diagnosis-comparison">기준 점수 확인하기</a></p>}
      {plan.baseline && <>
      <p>조치 완료 {result.done}/{result.rows.length}개 · 후속 확인 기록 {Object.values(plan.checklist).filter(item => item.done && item.effect?.trim()).length}개</p>
      <div className="improvement-list">{result.rows.map(row => {
        const item = plan.checklist[row.id] ?? {evidence:'',done:false,effect:''};
        return <article className="assessment-card" key={row.id}>
          <h3>{row.name}</h3><p>기준 {row.score}/100{row.recentScore !== null && ` → 재진단 ${row.recentScore}/100`} · {row.status}</p>
          <p><strong>{row.score === 100 ? '유지할 점' : '먼저 해볼 일'}</strong> {row.action}</p>
          {row.focus.length > 0 && <details><summary>보완할 문항 {row.focus.length}개</summary><ul>{row.focus.map(question => <li key={question}>{question}</li>)}</ul></details>}
          <details><summary>교훈과 참고할 장</summary><p>{lessons[row.id]}</p>
            {row.follow.map(n => <Link className="follow-link" key={n} href={`/chapters/${n}/`}>제{n}장</Link>)}
          </details>
          <label className="note">{row.name} 조치 기록
            <textarea rows={2} maxLength={500} value={item.evidence} onChange={e => setItem(row.id,{...item,evidence:e.target.value})}
              placeholder="예) 실제로 실행한 조치를 한 줄로 적으세요." />
          </label>
          <label className="check-control"><input type="checkbox" disabled={!item.evidence.trim()} checked={item.done}
            onChange={e => setItem(row.id,{...item,done:e.target.checked})} /> 조치 완료</label>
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
