import { useState } from 'react';
import { caseProgress, meetingCase } from '../../lib/cases.mjs';

const reportFields = [
  ['finding','발견 사항'], ['action','개선 조치'], ['owner','담당 역할'], ['due','확인 예정일'],
  ['evidence','확인한 근거'], ['check','다시 확인할 기준'], ['status','진행 상태'],
];

export default function SavedCases({ cases, ready, openCase }) {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState([]);
  const [notice, setNotice] = useState('');
  const rows = cases.filter(record => selected.includes(record.id)).map(meetingCase);
  const report = ['안전 개선과제 회의 요약', ...rows.map((row, index) => [
    `${index + 1}. ${row.scope}`, ...reportFields.map(([key, label]) => `${label} · ${row[key]}`),
  ].join('\n'))].join('\n\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setNotice('선택한 과제의 회의 요약을 복사했습니다.');
    } catch {
      setNotice('자동 복사에 실패했습니다. 아래 텍스트를 선택해 복사할 수 있습니다.');
    }
  }

  return <section className="paper saved-cases" id="saved-cases" aria-labelledby="saved-cases-title">
    <div className="saved-cases-heading"><h2 id="saved-cases-title">저장된 개선과제</h2>
      {!!cases.length && <button type="button" aria-expanded={selecting} onClick={() => {
        setSelecting(!selecting);
        setNotice('');
      }}>{selecting ? '선택 닫기' : '회의 요약 만들기'}</button>}
    </div>
    {ready && !cases.length && <p>아직 저장한 과제가 없습니다.</p>}
    {selecting && <p>회의에서 공유할 과제만 선택하세요.</p>}
    <ul className="case-list">{cases.map(record => {
      const title = record.focus ? record.context?.items[Number(record.focus.split('-')[1])]?.question || record.scope : record.scope;
      return <li key={record.id}>
        {selecting ? <label className="meeting-choice"><input type="checkbox" checked={selected.includes(record.id)} onChange={event => {
          setSelected(previous => event.target.checked ? [...previous, record.id] : previous.filter(id => id !== record.id));
          setNotice('');
        }} />{title}</label> : <button type="button" onClick={() => openCase(record)}>{title}</button>}
        <span>{caseProgress(record).status}{record.values.due && ` · 확인 ${record.values.due}`}</span>
      </li>;
    })}</ul>
    {selecting && rows.length > 0 && <>
      <div className="actions"><button type="button" onClick={copy}>회의 요약 복사</button>
        <button type="button" onClick={() => window.print()}>회의 요약 인쇄</button></div>
      <p role="status">{notice}</p>
      <article className="meeting-sheet">
        <h3>안전 개선과제 회의 요약 <small>{rows.length}건</small></h3>
        {rows.map((row, index) => <section key={index}>
          <h4>{index + 1}. {row.scope}</h4>
          <dl>{reportFields.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{row[key]}</dd></div>)}</dl>
        </section>)}
      </article>
      <details><summary>복사용 텍스트 보기</summary><textarea className="assessment-report" aria-label="회의 요약 텍스트" readOnly value={report} /></details>
    </>}
  </section>;
}
