import Link from 'next/link';
import { followUpVisual } from '../../lib/follow-up.mjs';
import { BasisLink, QuestionBasis } from '../basis-links';

function Study({ item }) {
  const [summary, question, observation, chapter, anchor] = item.study;
  const visual = followUpVisual(item.source);
  return <details><summary>관련 개념과 그림·표</summary>
    <dl className="follow-up-study">
      <div><dt>Summary · 핵심 개념</dt><dd>{summary}</dd></div>
      <div><dt>Question · 사례 질문</dt><dd>{question}</dd></div>
      <div><dt>Observation · 현장에서 볼 것</dt><dd>{observation}</dd></div>
    </dl>
    <Link href={`/chapters/${chapter}/#${anchor}`}>제{chapter}장 서브노트 보기</Link>
    {visual && <p><Link href={`/chapters/${visual[0]}/#${visual[1]}`}>{visual[2]} 보기</Link></p>}
  </details>;
}

function FieldGuide({ item }) {
  const {scenario, alternative, questionSpecific} = item.examples;
  return <details className="follow-up-field-guide">
    <summary>현장 시나리오·다른 예시·확인 근거</summary>
    <p className="follow-up-sources">{questionSpecific ? '이 문항의 가상 예시입니다.' : '이 점검 영역에 해당하는 가상 예시입니다.'}</p>
    <dl className="follow-up-study">
      <div><dt>현장 시나리오</dt><dd>{scenario}</dd></div>
      <div><dt>다른 예시</dt><dd>{alternative}</dd></div>
    </dl>
    <h4>내 현장에서 확인하는 순서</h4>
    <ol className="follow-up-evidence-list">
      <li><strong>무엇을 볼지 정하기</strong> {item.criteria}</li>
      <li><strong>자료나 관찰 기록 찾기</strong>
        <ul>{item.sources.map(source => <li key={source}>{source}</li>)}</ul>
        <p>기록 예시 · {item.evidenceExample || '확인 날짜 / 본 자료나 관찰한 장소 / 문항과 일치한 점 / 남은 항목'}</p>
      </li>
      <li><strong>다시 확인하기</strong> {item.verification}</li>
    </ol>
  </details>;
}

export function PriorityChecks({ items, openQuestion }) {
  if (!items.length) return null;
  return <section className="priority-checks" aria-labelledby="priority-checks-title">
    <h3 id="priority-checks-title">먼저 확인할 핵심 문항 {items.length}개</h3>
    <p>종합 점수와 별도로, 선택한 점검 범위에서 우선 확인할 문항입니다. <BasisLink section="levels">선정 기준</BasisLink></p>
    <ul>{items.map(item => <li key={item.id}>
      <span>{item.status}</span><button type="button" onClick={() => openQuestion(item.id)}>{item.question}</button>
    </li>)}</ul>
  </section>;
}

export default function FollowUp({ items, template, savedCases, scope, ready, addCase, notice, openQuestion, chooseScope }) {
  if (!items.length) return null;
  const groups = [
    { title:'오늘 먼저 살펴볼 조치', priority:0 },
    { title:'기한을 정해 보완할 조치', priority:1 },
    { title:'근거부터 확인할 일', priority:2 },
  ].map(group => ({...group, items:items.filter(item => item.priority === group.priority)}));
  function card(item) {
    const saved = savedCases.find(entry => entry.focus === item.id && entry.kind === item.kind);
    return <li key={item.id} className="follow-up-card follow-up-overview" data-kind={item.kind}>
      <p className="follow-up-label">{item.area}</p>
      <p className="follow-up-action"><strong>{item.action}</strong></p>
      <div className="actions">
        {saved ? <Link className="cta" href={`/workspace/?case=${saved.id}`}>저장한 과제 열기</Link>
          : <button className="follow-up-primary" type="submit" form={`save-${item.id}`} disabled={!ready || !scope}>할 일 저장</button>}
        <button className="diagnosis-secondary" type="button" onClick={() => openQuestion(item.id)}>문항 다시 보기</button>
      </div>
      {saved ? <p className="follow-up-sources">{saved.values.due ? `확인 예정일 ${saved.values.due}` : '확인 예정일 미정 · 저장한 과제에서 정할 수 있습니다.'}</p> :
        <form id={`save-${item.id}`} onSubmit={event => {
          event.preventDefault();
          addCase(item, new FormData(event.currentTarget).get('due'));
        }}>
          <details><summary>확인 예정일 추가 · 선택</summary>
            <label className="note">확인 예정일<input type="date" name="due" /></label>
          </details>
        </form>}
      <details>
        <summary>관련 문항·이유·현장 예시 보기</summary>
        <p className="follow-up-sources">관련 문항 · {item.question}</p>
        <p>{item.reason}</p>
        <p className="follow-up-sources"><strong>내가 남긴 근거</strong> · {item.evidence || '아직 입력하지 않았습니다.'}</p>
        <FieldGuide item={item} />
        <Study item={item} />
      </details>
      <QuestionBasis template={template} id={item.id} action />
    </li>;
  }
  return <section className="follow-up-panel" aria-labelledby="follow-up-title">
    <h3 id="follow-up-title">진단 후 할 일 전체</h3>
    <p className="follow-up-counts">총 {items.length}개 · 필요한 과제를 여러 건 저장할 수 있습니다.</p>
    {!scope && <p><button className="diagnosis-secondary" onClick={chooseScope}>점검 범위 선택</button> 후 할 일을 저장할 수 있습니다.</p>}
    <p role="status">{notice}</p>
    {savedCases.length > 0 && <p><Link href="/workspace/#saved-cases">저장한 과제 모아 보기 · 회의 요약 만들기</Link></p>}
    {groups.filter(group => group.items.length).map(group => <section key={group.priority} className="follow-up-group">
      <h4>{group.title} <span>{group.items.length}개</span></h4>
      <ul className="follow-up-list">{group.items.map(card)}</ul>
    </section>)}
  </section>;
}
