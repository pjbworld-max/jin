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

export default function FollowUp({ items, scope, ready, addCase, notice, openQuestion, chooseScope }) {
  if (!items.length) return null;
  const groups = [
    { title:'먼저 살펴볼 조치', priority:0 },
    { title:'일부 실행한 항목 보완', priority:1 },
    { title:'실행 여부와 근거 확인', priority:2 },
  ].map(group => ({...group, items:items.filter(item => item.priority === group.priority)}));
  function card(item) {
    return <li key={item.id} className="follow-up-card follow-up-overview" data-kind={item.kind}>
      <p className="follow-up-label">{item.area}</p>
      <p className="follow-up-action"><strong>{item.action}</strong></p>
      <div className="actions">
        <button className="follow-up-primary" type="button" disabled={!ready || !scope} onClick={() => addCase(item)}>
          {item.kind === 'action' ? '이 조치 저장하기' : '확인할 일 저장하기'}
        </button>
        <button className="diagnosis-secondary" type="button" onClick={() => openQuestion(item.id)}>문항 다시 보기</button>
      </div>
      <details>
        <summary>관련 문항·이유·현장 예시 보기</summary>
        <p className="follow-up-sources">관련 문항 · {item.question}</p>
        <p>{item.reason}</p>
        <p className="follow-up-sources"><strong>내가 남긴 근거</strong> · {item.evidence || '아직 입력하지 않았습니다.'}</p>
        <FieldGuide item={item} />
        <Study item={item} />
      </details>
    </li>;
  }
  return <section className="follow-up-panel" aria-labelledby="follow-up-title">
    <h3 id="follow-up-title">진단 후 할 일 전체</h3>
    <p className="follow-up-counts">총 {items.length}개 · 진단 답변을 기준으로 묶었습니다.</p>
    {!scope && <p><button className="diagnosis-secondary" onClick={chooseScope}>점검 범위 선택</button> 후 할 일을 저장할 수 있습니다.</p>}
    <p role="status">{notice}</p>
    {groups.filter(group => group.items.length).map(group => <section key={group.priority} className="follow-up-group">
      <h4>{group.title} <span>{group.items.length}개</span></h4>
      <ul className="follow-up-list">{group.items.map(card)}</ul>
    </section>)}
  </section>;
}
