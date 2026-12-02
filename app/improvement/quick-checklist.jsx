import Link from 'next/link';
import { QuestionBasis } from '../basis-links';
import { caseProgress } from '../../lib/cases.mjs';

export default function QuickChecklist({ items, scope, template, cases, saveAction, notice }) {
  const activeCases = cases.filter(record => record.scope === scope && record.template === template);
  const groups = [
    {title:'먼저 개선할 일', items:items.filter(item => item.kind === 'action')},
    {title:'자료나 현장을 확인할 일', items:items.filter(item => item.kind === 'evidence')},
  ];
  const remainingCases = activeCases.filter(record => !items.some(item => item.id === record.focus && item.kind === record.kind));
  return <section className="paper quick-improvement" id="improvement-checklist">
    <h2>이번 진단에서 할 일</h2>
    <p>진단에서 확인된 할 일 <strong>{items.length}개</strong> · 현장에서 진행한 상태를 선택하면 자동 저장됩니다.</p>
    <p className="checklist-notice" role="status" hidden={!notice}>{notice}</p>
    {!items.length && <p>현재 응답에서 제안된 개선 또는 근거 확인 항목이 없습니다.</p>}
    {groups.filter(group => group.items.length).map(group => <section key={group.title}>
      <h3>{group.title} <small>{group.items.length}개</small></h3>
      <ul className="quick-improvement-list">{group.items.map(item => {
        const saved = activeCases.find(record => record.focus === item.id && record.kind === item.kind);
        const status = saved ? caseProgress(saved).status : '';
        const doneLabel = item.kind === 'evidence' ? '자료·현장을 살펴봄' : '조치함';
        return <li key={item.id}>
          <header><span>{item.area}</span>{status && <strong>{status}</strong>}</header>
          <p><strong>{item.action}</strong></p>
          <div className="actions">
            {!saved && <button type="button" onClick={() => saveAction(item, false)}>시작하기</button>}
            {!saved?.actionDone && <button type="button" onClick={() => saveAction(item, true)}>{doneLabel}</button>}
            {saved && <Link href={`/workspace/?case=${saved.id}`}>
              {saved.actionDone && !caseProgress(saved).complete ? '확인 결과 남기기' : '과제 상세 보기'}
            </Link>}
            {!saved && <Link href={`/assessment/#question-${item.id}`}>진단 문항 보기</Link>}
          </div>
          <details className="diagnosis-extra"><summary>관련 문항과 확인 자료</summary>
            <p>{item.question}</p><p>{item.reason}</p>
            <p>{item.sources.join(' · ')}</p><p>{item.verification}</p>
          </details>
          <QuestionBasis template={template} id={item.id} action />
        </li>;
      })}</ul>
    </section>)}
    {remainingCases.length > 0 && <details className="diagnosis-extra"><summary>이 범위에서 이전에 진행한 과제 {remainingCases.length}건</summary>
      <ul>{remainingCases.map(record => <li key={record.id}><Link href={`/workspace/?case=${record.id}`}>{record.values.action || record.scope}</Link> · {caseProgress(record).status}</li>)}</ul>
    </details>}
  </section>;
}
