import Link from 'next/link';
import { NoteReference } from '../../basis-links';
import { assessmentDomains, assessmentScoreLevels, assessmentTemplates, blankAssessment } from '../../../lib/assessment.mjs';
import { basisRules, questionBasis } from '../../../content/assessment-basis.mjs';
import { followUps } from '../../../lib/follow-up.mjs';

export const metadata = {title:'자가진단 설계 근거 · 안전나침반'};

function ScopeBasis({ template, label }) {
  const domains = assessmentDomains({template});
  const answers = Object.fromEntries(domains.flatMap(domain => domain.items.map((_, index) => [`${domain.id}-${index}`, '0'])));
  const suggestions = followUps({...blankAssessment(), template, answers});
  return <details className="basis-scope" id={template}>
    <summary>{label} · 18문항</summary>
    {domains.map(domain => <section key={domain.id} className="basis-domain">
      <h3>{domain.name}</h3>
      <ol>{domain.items.map((item, index) => {
        const id = `${domain.id}-${index}`;
        const {reason, reference} = questionBasis(template, id);
        const {action} = suggestions.find(item => item.id === id);
        return <li key={id}>
          <strong>{item.question}</strong>
          <p>{reason}</p>
          <p><NoteReference reference={reference} /></p>
          <p><strong>확인 자료 예시</strong> {Object.values(item.sources).join(' · ')}</p>
          <p><strong>미실행 시 조치 예시</strong> {action}</p>
        </li>;
      })}</ol>
    </section>)}
  </details>;
}

export default function AssessmentBasisPage() {
  return <main className="shell basis-page">
    <header className="paper">
      <h1>자가진단 설계 근거</h1>
      <p>교재의 원리가 안전나침반의 문항·점수·개선과제에 어떻게 적용됐는지 확인할 수 있습니다.</p>
      <p className="basis-source">기준 교재 · Roughton, Crutchfield, Waite (2019), <cite>Safety Culture: An Innovative Leadership Approach</cite> 제2판</p>
      <nav aria-label="설계 근거 목차"><a href="#questions">18문항 구성</a><a href="#levels">점수·개선 단계</a><a href="#actions">개선과제</a><a href="#question-map">문항별 근거</a></nav>
      <Link href="/assessment/">자가진단 열기</Link>
    </header>
    <section className="paper" aria-labelledby="basis-rules-title">
      <h2 id="basis-rules-title">기능별 서브노트 근거</h2>
      <div className="basis-rule-list">{basisRules.map(([id, title, references, principle, application]) =>
        <section key={id} id={id}>
          <h3>{title}</h3>
          <dl><div><dt>{references.length ? '교재에서 확인한 원리' : '기능의 목적'}</dt><dd>{principle}</dd></div>
            <div><dt>안전나침반 적용</dt><dd>{application}</dd></div></dl>
          {id === 'levels' && <ul className="score-level-scale" aria-label="앱 개선 단계별 점수">
            {assessmentScoreLevels.map(({id, label, min, max}) => <li key={id} data-score-level={id}><b>{label}</b> {min}~{max}점</li>)}
          </ul>}
          {references.length > 0 && <ul className="basis-references">{references.map(reference => <li key={reference}><NoteReference reference={reference} /></li>)}</ul>}
        </section>)}</div>
    </section>
    <section className="paper" id="question-map" aria-labelledby="question-map-title">
      <h2 id="question-map-title">점검 범위별 문항 근거</h2>
      <p>범위를 열면 각 문항의 목적, 해당 서브노트 위치, 확인 자료와 조치 예시를 볼 수 있습니다. 기존 공통 진단에는 부서 안전관리 전반과 같은 문항 근거를 적용합니다.</p>
      {assessmentTemplates.map(({id, label}) => <ScopeBasis key={id} template={id} label={label} />)}
    </section>
  </main>;
}
