import Link from 'next/link';

function Study({ item }) {
  const [summary, question, observation, chapter, anchor] = item.study;
  return <details><summary>학습과 현장 적용</summary>
    <dl className="follow-up-study">
      <div><dt>Summary · 핵심 개념</dt><dd>{summary}</dd></div>
      <div><dt>Question · 사례 질문</dt><dd>{question}</dd></div>
      <div><dt>Observation · 현장에서 볼 것</dt><dd>{observation}</dd></div>
    </dl>
    <Link href={`/chapters/${chapter}/#${anchor}`}>제{chapter}장 서브노트 보기</Link>
  </details>;
}

export default function FollowUp({ items, scope, ready, addCase, notice, openQuestion, chooseScope }) {
  const [first, ...rest] = items;
  if (!first) return null;
  const actionCount = items.filter(item => item.kind === 'action').length;
  function card(item, featured) {
    return <article key={item.id} className="follow-up-card" data-kind={item.kind}>
      <p className="follow-up-label">{item.kind === 'action' ? '보완할 항목' : '확인할 근거'} · {item.area}</p>
      {featured ? <h3>{item.action}</h3> : <h4>{item.action}</h4>}
      <p className="follow-up-sources">관련 문항 · {item.question}</p>
      {item.kind === 'evidence' && <p className="follow-up-sources">찾아볼 자료 · {item.sources.join(' / ')}</p>}
      <div className="actions">
        <button className="follow-up-primary" type="button" disabled={!ready || !scope} onClick={() => addCase(item)}>
          {item.kind === 'action' ? '이 조치 저장하기' : '확인할 일 저장하기'}
        </button>
        <button className="diagnosis-secondary" type="button" onClick={() => openQuestion(item.id)}>문항 다시 보기</button>
      </div>
      <Study item={item} />
    </article>;
  }
  return <div className="follow-up-panel">
    <h3>이번에 할 일</h3>
    <p className="follow-up-counts">보완할 문항 {actionCount}개 · 근거 확인이 필요한 문항 {items.length - actionCount}개</p>
    {!scope && <p><button className="diagnosis-secondary" onClick={chooseScope}>점검 범위 선택</button> 후 할 일을 저장할 수 있습니다.</p>}
    {card(first, true)}
    {rest.length > 0 && <details><summary>다른 후속 과제 {rest.length}개 보기</summary>
      <div className="follow-up-list">{rest.map(item => card(item, false))}</div>
    </details>}
    <p role="status">{notice}</p>
  </div>;
}
