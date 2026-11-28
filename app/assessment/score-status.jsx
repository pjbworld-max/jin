export default function ScoreStatus({ result, openQuestion }) {
  const {total, scoredOnly, assessed, size, pending} = result;
  const openItems = pending.filter(item => item.reason !== '미응답');
  const unanswered = pending.length - openItems.length;
  return <div className="score-readiness">
    <p><strong>{total !== null ? `현재 종합 점수 ${total}/100` : scoredOnly !== null
      ? `평가된 문항의 참고 점수 ${scoredOnly}/100`
      : '아직 점수에 반영된 문항이 없습니다.'}</strong> <span>· {assessed}/{size}문항 평가됨</span></p>
    {pending.length > 0 && <>
      <p>미응답 {unanswered}개 · 모르겠어요 {openItems.filter(item => item.reason === '모르겠어요').length}개 · ‘예’ 근거 미입력 {openItems.filter(item => item.reason === '예 · 근거 미입력').length}개</p>
      {openItems.length > 0 && <details><summary>다시 확인할 문항 {openItems.length}개</summary>
        <ul className="score-pending">{openItems.map(({id,question,reason}) => <li key={id}>
          <span>{reason}</span>
          {openQuestion ? <button type="button" className="diagnosis-secondary" onClick={() => openQuestion(id)}>{question}</button>
            : <a href={`/assessment/#question-${id}`}>{question}</a>}
        </li>)}</ul>
      </details>}
    </>}
  </div>;
}
