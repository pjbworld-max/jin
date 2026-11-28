import Link from 'next/link';
import { caseProgress, caseReport } from '../../lib/cases.mjs';
import { fieldMeasure } from '../../lib/follow-up.mjs';
import { caseWorkGuide } from '../../lib/follow-up-examples.mjs';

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
  const { status, complete } = caseProgress(record);
  const isEvidence = record.kind === 'evidence';
  const item = record.context?.items[Number(record.focus.split('-')[1])];
  const guide = caseWorkGuide(record);
  const measure = fieldMeasure(values);
  const hasInvalidCounts = ['before','after'].some(key =>
    (values[`${key}Count`] || values[`${key}Total`]) && !measure[key]);

  return <main className="shell">
    <header className="hero">
      <p>{isEvidence ? '근거 확인 과제' : '개선과제'} · {status}</p>
      <h1>{isEvidence ? '확인할 일' : '저장한 개선 조치'}</h1>
      <p>{record.scope} · {area}</p>
      <div className="actions"><button type="button" onClick={showCases}>과제 목록</button>
        <Link className="cta" href="/assessment/#assessment-results">진단 결과로 돌아가기</Link></div>
    </header>
    <section className="paper diagnosis-card"><h2>{isEvidence ? '1. 자료나 현장 살피기' : '1. 현장에서 실행하기'}</h2>
      {item && <div className="quick-case-origin">
        <p><strong>관련 문항</strong> · {item.question}</p>
        <p><strong>진단 응답</strong> · {item.rating}{item.evidence && ` / 내가 남긴 근거 · ${item.evidence}`}</p>
      </div>}
      <p className="quick-case-next">{values.action || '확인하거나 실행할 일을 적어 주세요.'}</p>
      <ActionGuide guide={guide} isEvidence={isEvidence} />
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
      <label className="check-control"><input type="checkbox" checked={Boolean(actionDone && values.action?.trim())}
        disabled={!values.action?.trim()} onChange={e => update('actionDone', e.target.checked)} />{isEvidence ? '자료 또는 현장을 살펴봤습니다' : '조치를 실행했습니다'}</label>
    </section>
    {actionDone && values.action?.trim() && <section className="paper diagnosis-card"><h2>2. {isEvidence ? '확인 결과 기록' : '조치 효과 확인'}</h2>
      <p>{guide?.verify || values.check}</p>
      {guide && <p className="quick-case-example"><strong>{guide.sampleSpecific ? '후속 확인 기록 예시 · 가상' : '후속 확인에 넣을 항목'}</strong>{guide.result}</p>}
      <label className="note">후속 확인 기록
        <textarea rows={2} maxLength={1200} placeholder="확인한 날짜, 자료 또는 관찰 내용, 남은 문제" value={values.verificationEvidence || ''}
          onChange={e => update('verificationEvidence',e.target.value)} />
      </label>
      <fieldset className="assessment-fieldset" disabled={!actionDone || !values.action?.trim() || !values.verificationEvidence?.trim()}>
        <legend>검토 결과</legend>
        <div className="assessment-choices">
          {[
            ['effective',isEvidence ? '근거 확보' : '효과 확인'],
            ['partial',isEvidence ? '추가 확인 필요' : '일부 개선'],
            ['ineffective',isEvidence ? '근거 확보 못함' : '개선 확인 못함'],
          ].map(([value,label]) => <button type="button" key={value} aria-pressed={values.outcome === value}
            onClick={() => update('outcome', values.outcome === value ? '' : value)}>{label}</button>)}
        </div>
      </fieldset>
      {!complete && <p className="assessment-hint">관찰한 내용을 한 줄로 남기면 검토 결과를 선택할 수 있습니다.</p>}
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
    <p role="status">{notice}</p>
  </main>;
}
