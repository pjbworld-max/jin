import { assessmentScoreLevel, assessmentScoreLevels } from '../../lib/assessment.mjs';
import { BasisLink } from '../basis-links';

export function ScoreLevelBadge({ score }) {
  const level = assessmentScoreLevel(score);
  if (!level) return null;
  return <span className="score-level-badge" data-score-level={level.id}>
    <i className="score-level-mark" aria-hidden="true" />{level.label}
  </span>;
}

export function ScoreLevelScale({ score, compact = false }) {
  const level = assessmentScoreLevel(score);
  return <div className="score-level-guide">
    <p className="score-level-guide-title"><strong>자가진단 개선 단계</strong> {!compact && <small>점수가 낮을수록 개선 우선순위가 높아요.</small>}</p>
    <ol className="score-level-scale" aria-label="자가진단 단계별 점수 구간">
      {assessmentScoreLevels.map(item => <li key={item.id} data-score-level={item.id}
        aria-current={item.id === level?.id ? 'true' : undefined}>
        <b>{item.id === 'critical' && <i className="score-level-mark" aria-hidden="true" />}{item.label}</b>
        <span>{item.min}~{item.max}점</span>
        {item.id === level?.id && <small>현재 단계</small>}
      </li>)}
    </ol>
    <small>{compact ? '앱의 자가진단 기준 · 공식 위기경보 및 안전관리등급과 별개' : '앱 내부의 개선 기준입니다. 공식 재난 위기경보와 안전관리등급은 별도 기준을 따릅니다.'}</small>
    <p className="score-basis-link"><BasisLink section="levels">점수와 단계의 근거</BasisLink></p>
  </div>;
}
