import { assessmentScoreLevel } from '../../lib/assessment.mjs';
import { ScoreLevelBadge, ScoreLevelScale } from './score-level';
import { BasisLink } from '../basis-links';

export default function ScoreStatus({ result, openQuestion }) {
  const {total, scoredOnly, assessed, size, pending} = result;
  const level = assessmentScoreLevel(total);
  const openItems = pending.filter(item => item.reason !== '미응답');
  const unanswered = pending.length - openItems.length;
  return <div className="score-readiness" data-score-level={level?.id}>
    {level ? <>
      <div className="score-level-result">
        <div>
          <span>현재 종합 점수</span>
          <div className="score-level-number"><strong>{total}<small> / 100</small></strong> <ScoreLevelBadge score={total} /></div>
        </div>
        <span>{assessed}/{size}문항 평가 완료</span>
      </div>
      <p>{level.guidance}</p>
      <details className="current-level-details"><summary>점수와 개선 단계 기준</summary><ScoreLevelScale score={total} /></details>
    </> : <><p><strong>{scoredOnly !== null
      ? `평가된 문항의 참고 점수 ${scoredOnly}/100`
      : '아직 점수에 반영된 문항이 없습니다.'}</strong> <span>· {assessed}/{size}문항 평가됨</span></p>
      <p className="score-level-pending">모든 문항의 평가가 끝나면 종합 점수와 개선 단계가 표시됩니다.</p>
      <p><BasisLink section="score">응답과 점수 산정 기준</BasisLink></p>
    </>}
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
