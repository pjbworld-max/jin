import Link from 'next/link';
import { compareDiagnosisItems } from '../../lib/improvement.mjs';

export default function DiagnosisChanges({ baseline, recent, canOpenQuestion }) {
  const items = compareDiagnosisItems(baseline, recent);
  if (!items.length) return null;
  const changed = items.filter(item => item.change || item.evidenceChanged);
  const outstanding = items.filter(item => item.needsWork);
  return <section className="diagnosis-changes" id="diagnosis-changes" aria-labelledby="diagnosis-changes-title">
    <h3 id="diagnosis-changes-title">재진단에서 달라진 문항</h3>
    <ul className="diagnosis-change-counts">
      <li>개선 <strong>{changed.filter(item => item.change > 0).length}개</strong></li>
      <li>평가 하락 <strong>{changed.filter(item => item.change < 0).length}개</strong></li>
      <li>근거만 변경 <strong>{changed.filter(item => !item.change).length}개</strong></li>
      <li>보완할 문항 <strong>{outstanding.length}개</strong></li>
    </ul>
    {changed.length ? <ul className="diagnosis-change-list">{changed.map(item => <li key={item.id}>
      <div className="diagnosis-change-question"><strong>{item.question}</strong><span>{item.before} → {item.after}</span></div>
      <dl className="diagnosis-basis"><div><dt>첫 진단 근거</dt><dd>{item.beforeEvidence || '기록 없음'}</dd></div>
        <div><dt>재진단 근거</dt><dd>{item.afterEvidence || '기록 없음'}</dd></div></dl>
    </li>)}</ul> : <p>두 기록의 응답과 확인 근거가 같습니다.</p>}
    {outstanding.length > 0 && <details open={outstanding.length <= 4 || undefined}>
      <summary>보완할 문항 {outstanding.length}개 보기</summary>
      <ul>{outstanding.map(item => <li key={item.id}>{canOpenQuestion ?
        <Link href={`/assessment/#question-${item.id}`}>{item.question}</Link> : item.question} · {item.after}</li>)}</ul>
    </details>}
  </section>;
}
