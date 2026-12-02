import Link from 'next/link';
import { useState } from 'react';
import { QuestionBasis } from '../basis-links';
import { caseProgress } from '../../lib/cases.mjs';
import CaseStatus, { taskStage } from '../workspace/case-status';

export default function QuickChecklist({ items, scope, template, cases, saveAction, notice }) {
  const [filter, setFilter] = useState('all');
  const activeCases = cases.filter(record => record.scope === scope && record.template === template);
  const rows = items.map(item => {
    const saved = activeCases.find(record => record.focus === item.id && record.kind === item.kind);
    return {item, saved, stage:saved ? taskStage(saved) : 'work'};
  });
  const shown = rows.filter(row => filter === 'all' || row.stage === filter);
  const groups = [
    ['action','먼저 개선할 일'], ['evidence','자료나 현장을 확인할 일'],
  ];
  const remainingCases = activeCases.filter(record => !items.some(item => item.id === record.focus && item.kind === record.kind));
  return <section className="paper quick-improvement" id="improvement-checklist">
    <h2>이번 진단에서 할 일</h2>
    {items.length > 0 && <p className="checklist-kind-count"><strong>현장 조치 {items.filter(item => item.kind === 'action').length}개</strong>
      <strong>근거 확인 {items.filter(item => item.kind === 'evidence').length}개</strong></p>}
    {items.length > 0 && <div className="task-filters" role="group" aria-label="체크리스트 상태로 보기">
      {[['all','전체'], ['work','할 일'], ['verify','후속 확인'], ['done','확인 완료']].map(([id,label]) =>
        <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
          {label} {id === 'all' ? rows.length : rows.filter(row => row.stage === id).length}
        </button>)}
    </div>}
    <p className="checklist-notice" role="status" hidden={!notice}>{notice}</p>
    {!items.length && <p>현재 응답에서 제안된 개선 또는 근거 확인 항목이 없습니다.</p>}
    {items.length > 0 && !shown.length && <p role="status">이 상태에 해당하는 항목이 없습니다.</p>}
    {groups.map(([kind,title]) => {
      const group = shown.filter(row => row.item.kind === kind);
      return group.length > 0 && <section key={kind}>
      <h3>{title} <small>{group.length}개</small></h3>
      <ul className="quick-improvement-list">{group.map(({item,saved,stage}) => {
        const doneLabel = item.kind === 'evidence' ? '자료·현장을 살펴봄' : '조치함';
        return <li key={item.id}>
          <header><span>{item.area}</span>{saved ? <CaseStatus record={saved} /> : <span className="task-status">시작 전</span>}</header>
          <p><strong>{item.action}</strong></p>
          <div className="actions">
            {!saved && <button type="button" onClick={() => saveAction(item, false)}>시작하기</button>}
            {!saved?.actionDone && <button className="diagnosis-primary" type="button" onClick={() => saveAction(item, true)}>{doneLabel}</button>}
            {saved && <Link className={stage === 'verify' ? 'cta' : undefined} href={`/workspace/?case=${saved.id}`}>
              {stage === 'verify' ? '후속 확인 열기' : '과제 상세 보기'}
            </Link>}
          </div>
          <details className="diagnosis-extra"><summary>관련 문항과 확인 자료</summary>
            <p>{item.question}</p><p>{item.reason}</p>
            <p>{item.sources.join(' · ')}</p><p>{item.verification}</p>
            <Link href={`/assessment/#question-${item.id}`}>진단 문항 보기</Link>
            <QuestionBasis template={template} id={item.id} action />
          </details>
        </li>;
      })}</ul>
      </section>;
    })}
    {remainingCases.length > 0 && <details className="diagnosis-extra"><summary>이 범위에서 이전에 진행한 과제 {remainingCases.length}건</summary>
      <ul>{remainingCases.map(record => <li key={record.id}><Link href={`/workspace/?case=${record.id}`}>{record.values.action || record.scope}</Link> · {caseProgress(record).status}</li>)}</ul>
    </details>}
  </section>;
}
