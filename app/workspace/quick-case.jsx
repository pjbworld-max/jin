import Link from 'next/link';
import { caseProgress, caseReport, hasVerification, verificationChoices } from '../../lib/cases.mjs';
import { fieldMeasure, followUpStudy, followUpVisual } from '../../lib/follow-up.mjs';
import { caseWorkGuide } from '../../lib/follow-up-examples.mjs';
import { QuestionBasis } from '../basis-links';
import CaseStatus, { taskStage } from './case-status';

function ActionGuide({ guide, isEvidence }) {
  if (!guide) return null;
  return <div className="quick-case-guide">
    <h3>{isEvidence ? '무엇부터 확인할까요?' : '현장에서 이렇게 해보세요'}</h3>
    <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <dl>
      <div><dt>확인할 자료</dt><dd>{guide.sources.join(' · ')}</dd></div>
      <div><dt>다시 확인할 때</dt><dd>{guide.when}</dd></div>
    </dl>
    <p className="quick-case-example"><strong>{guide.sampleSpecific ? '조치 기록 예시 · 가상' : '기록에 넣을 항목'}</strong>{guide.sample}</p>
    <details className="diagnosis-extra"><summary>현장 시나리오와 다른 예시</summary>
      <p><strong>{guide.questionSpecific ? '이 문항의 가상 시나리오' : '같은 영역의 가상 시나리오'}</strong> · {guide.scenario}</p>
      <p><strong>다른 예시</strong> · {guide.alternative}</p>
    </details>
  </div>;
}

export default function QuickCase({ record, area, update, showCases, notice }) {
  const { values, actionDone } = record;
  const { complete } = caseProgress(record);
  const stage = taskStage(record);
  const isEvidence = record.kind === 'evidence';
  const item = record.context?.items[Number(record.focus.split('-')[1])];
  const guide = caseWorkGuide(record);
  const study = followUpStudy(record.template, record.source);
  const visual = followUpVisual(record.source);
  const verificationChecks = values.verificationChecks ?? [];
  const canReview = hasVerification(record);
  const measure = fieldMeasure(values);
  const hasInvalidCounts = ['before','after'].some(key =>
    (values[`${key}Count`] || values[`${key}Total`]) && !measure[key]);

  return <main className="shell">
    <section className="paper task-summary">
      <button type="button" className="diagnosis-secondary" onClick={showCases}>← 과제 목록</button>
      <CaseStatus record={record} />
      <h1 id="task-detail-title" tabIndex={-1}>{values.action?.trim() || (isEvidence ? '확인할 일' : '저장한 개선 조치')}</h1>
      <p>{record.scope} · {area}</p>
      <p className="task-meta"><span>담당 {values.owner?.trim() || '미정'}</span><span>확인 {values.due || '미정'}</span></p>
      <div className="task-next">
        <strong>다음 행동</strong>
        {stage === 'work' ? <label className="check-control"><input type="checkbox" checked={false}
          disabled={!values.action?.trim()} onChange={e => update('actionDone', e.target.checked)} />
          {isEvidence ? '자료나 현장을 살펴봤어요' : '조치를 실행했어요'}</label>
          : <a href="#task-verification">{stage === 'done' ? '기록한 결과 보기' : '후속 확인 결과 기록하기'}</a>}
      </div>
      <p role="status" className="task-save" hidden={!notice}>{notice}</p>
    </section>
    <section className="paper task-edit">
      <h2>실행 기록</h2>
      {stage !== 'work' && <label className="check-control"><input type="checkbox" checked
        onChange={e => update('actionDone', e.target.checked)} />{isEvidence ? '자료나 현장을 살펴봤어요' : '조치를 실행했어요'}</label>}
      <details className="diagnosis-extra"><summary>내용 수정 · 담당자와 날짜 추가</summary>
      <label className="note">{isEvidence ? '확인 방법' : '해볼 조치'}
        <textarea rows={2} maxLength={1200} value={values.action || ''} onChange={e => update('action',e.target.value)} />
      </label>
      <div className="quick-case-fields">
        <label className="note">담당 역할 <small>선택</small><input maxLength={100} value={values.owner || ''} onChange={e => update('owner',e.target.value)} /></label>
        <label className="note">확인 예정일 <small>선택</small><input type="date" value={values.due || ''} onChange={e => update('due',e.target.value)} /></label>
      </div>
      </details>
      <details className="diagnosis-extra"><summary>{values.executionNote?.trim() ? '내 실행 기록 보기·수정' : '내 실행 기록 남기기 · 선택'}</summary>
        <label className="note">실행 기록
          <textarea rows={2} maxLength={1200} value={values.executionNote || ''} onChange={e => update('executionNote', e.target.value)} />
        </label>
      </details>
    </section>
    {actionDone && values.action?.trim() && <section className="paper diagnosis-card" id="task-verification"><h2>{isEvidence ? '확인 결과' : '조치 효과 확인'}</h2>
      <p>{guide?.verify || values.check}</p>
      <fieldset className="assessment-fieldset assessment-evidence">
        <legend>무엇으로 다시 확인했나요?</legend>
        <div className="assessment-checks">
          {verificationChoices(record).map(([id,label]) => <label key={id}>
            <input type="checkbox" checked={verificationChecks.includes(id)}
              onChange={e => update('verificationChecks', e.target.checked
                ? [...verificationChecks,id] : verificationChecks.filter(key => key !== id))} />
            <span>{label}</span>
          </label>)}
        </div>
      </fieldset>
      <p className="assessment-hint">{canReview ? '아래에서 확인 결과를 선택하세요.' : '실제로 확인한 근거를 하나 이상 체크하세요.'}</p>
      <fieldset className="assessment-fieldset assessment-evidence" disabled={!canReview}>
        <legend>{isEvidence ? '확인 결과는 어떤가요?' : '조치 후 달라졌나요?'}</legend>
        <div className="assessment-choices">
          {[
            ['effective',isEvidence ? '근거 확보' : '개선됐어요'],
            ['partial',isEvidence ? '추가 확인 필요' : '일부만 나아졌어요'],
            ['ineffective',isEvidence ? '근거 확보 못함' : '개선을 확인하지 못했어요'],
          ].map(([value,label]) => <button type="button" key={value} aria-pressed={values.outcome === value}
            onClick={() => update('outcome', values.outcome === value ? '' : value)}>{label}</button>)}
        </div>
      </fieldset>
      <details className="diagnosis-extra">
        <summary>{values.verificationEvidence?.trim() ? '저장된 메모 보기·수정' : '메모 추가 · 선택'}</summary>
        {guide && <p className="quick-case-example"><strong>{guide.sampleSpecific ? '후속 확인 기록 예시 · 가상' : '메모에 넣을 항목'}</strong>{guide.result}</p>}
        <label className="note">후속 확인 메모
          <textarea rows={2} maxLength={1200} value={values.verificationEvidence || ''}
            onChange={e => update('verificationEvidence',e.target.value)} />
        </label>
      </details>
      {complete && isEvidence && <Link className="cta" href={`/assessment/#question-${record.focus}`}>진단 문항에서 응답 다시 검토</Link>}
      <details open={measure.before || measure.after ? true : undefined}>
        <summary>현장 수치 전후 비교 · 선택</summary>
        <label className="note">무엇을 셌나요?
          <input maxLength={100} placeholder="예) 기한 안에 마친 조치" value={values.metric || ''} onChange={e => update('metric',e.target.value)} />
        </label>
        <div className="quick-case-fields">
          {[['before','조치 전'],['after','조치 후']].map(([key,label]) => <fieldset key={key} className="assessment-fieldset">
            <legend>{label}</legend>
            <label className="note">조건에 맞은 건수<input inputMode="numeric" maxLength={5} value={values[`${key}Count`] || ''}
              onChange={e => update(`${key}Count`,e.target.value.replace(/\D/g,''))} /></label>
            <label className="note">확인한 전체 건수<input inputMode="numeric" maxLength={5} value={values[`${key}Total`] || ''}
              onChange={e => update(`${key}Total`,e.target.value.replace(/\D/g,''))} /></label>
          </fieldset>)}
        </div>
        {hasInvalidCounts && <p className="assessment-hint">지표 이름을 적고 전체 건수를 1 이상, 조건에 맞은 건수를 전체 건수 이하로 입력하세요.</p>}
        {(measure.before || measure.after) && <p className="quick-case-metric"><strong>{measure.label}</strong> · {measure.before || '미입력'} → {measure.after || '미입력'}</p>}
      </details>
      <details><summary>기록 텍스트 보기</summary>
        <textarea className="assessment-report" aria-label="개선과제 기록 텍스트" readOnly value={caseReport(record, area)} />
      </details>
    </section>}
    <details className="paper task-reference">
      <summary>이 과제의 근거와 현장 예시</summary>
      {item && <div className="quick-case-origin">
        <p><strong>관련 문항</strong> · {item.question}</p>
        <p><strong>진단 응답</strong> · {item.rating}{item.evidence && ` / 내가 남긴 근거 · ${item.evidence}`}</p>
      </div>}
      <ActionGuide guide={guide} isEvidence={isEvidence} />
      <QuestionBasis template={record.template} id={record.focus} action />
      {study && <details className="diagnosis-extra"><summary>관련 개념과 그림·표</summary>
        <p>{study[0]}</p><Link href={`/chapters/${study[3]}/#${study[4]}`}>제{study[3]}장 서브노트 보기</Link>
        {visual && <p><Link href={`/chapters/${visual[0]}/#${visual[1]}`}>{visual[2]} 보기</Link></p>}
      </details>}
      <p><Link href="/assessment/#assessment-results">진단 결과 보기</Link></p>
    </details>
  </main>;
}
