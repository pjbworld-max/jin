import { useState } from 'react';
import Link from 'next/link';
import { meetingCase } from '../../lib/cases.mjs';
import { safetyNewsDate } from '../../lib/safety-news-date.mjs';
import CaseStatus, { taskStage } from './case-status';

const reportFields = [
  ['finding','발견 사항'], ['action','개선 조치'], ['owner','담당 역할'], ['due','확인 예정일'],
  ['evidence','확인한 근거'], ['check','다시 확인할 기준'], ['status','진행 상태'],
];
const filters = [['all','전체'], ['work','조치·작성 중'], ['verify','확인·보완 필요'], ['done','확인 완료']];

function taskTitle(record) {
  return record.values.action?.trim() || record.scope || '제목 없는 개선과제';
}

export default function SavedCases({ cases, ready, openCase }) {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState([]);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('all');
  const today = ready ? safetyNewsDate() : '';
  const staged = cases.map(record => ({record, stage:taskStage(record)}));
  const shown = staged.filter(({stage}) => selecting || filter === 'all' || filter === stage);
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
    <div className="saved-cases-heading"><h2 id="saved-cases-title" tabIndex={-1}>저장된 개선과제</h2>
      {!!cases.length && <button type="button" aria-expanded={selecting} onClick={() => {
        setSelecting(!selecting);
        setNotice('');
      }}>{selecting ? '선택 닫기' : '회의 요약 만들기'}</button>}
    </div>
    {ready && !cases.length && <p>아직 저장한 과제가 없습니다. <Link href="/improvement/">진단에 맞는 개선 체크리스트 보기</Link></p>}
    {!selecting && cases.length > 0 && <div className="task-filters" role="group" aria-label="과제 상태로 보기">
      {filters.map(([value,label]) => <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
        {label} {value === 'all' ? cases.length : staged.filter(item => item.stage === value).length}
      </button>)}
    </div>}
    {selecting && <p>회의에서 공유할 과제만 선택하세요.</p>}
    {cases.length > 0 && !shown.length && <p role="status">이 상태에 해당하는 과제가 없습니다.</p>}
    <ul className="task-list">{shown.map(({record,stage}) => {
      const title = taskTitle(record);
      const {owner, due} = record.values;
      return <li key={record.id}>
        <div className="task-list-content">
          <CaseStatus record={record} />
          {selecting ? <label className="meeting-choice"><input type="checkbox" checked={selected.includes(record.id)} onChange={event => {
          setSelected(previous => event.target.checked ? [...previous, record.id] : previous.filter(id => id !== record.id));
          setNotice('');
          }} />{title}</label> : <h3>{title}</h3>}
          {record.scope && record.scope !== title && <p>{record.scope}</p>}
          <p className="task-meta"><span>담당 {owner?.trim() || '미정'}</span>
            <span>확인 {due ? <time dateTime={due}>{due}</time> : '미정'}</span>
            {due && today && stage !== 'done' && due <= today && <strong>{due < today ? '예정일 지남' : '오늘 확인'}</strong>}
          </p>
        </div>
        {!selecting && <button type="button" aria-label={`${stage === 'verify' ? '후속 확인' : '과제 보기'} · ${title}`}
          onClick={() => openCase(record)}>{stage === 'verify' ? '후속 확인' : '과제 보기'}</button>}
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
