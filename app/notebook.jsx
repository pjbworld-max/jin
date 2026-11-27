'use client';

import { useEffect, useState } from 'react';
import { readRecords, saveRecord } from '../lib/records.mjs';

export function Notes({ id, label, multiline = true, defaultValue = '' }) {
  const [value, setValue] = useState(defaultValue);
  const [status, setStatus] = useState('');
  useEffect(() => { setValue(readRecords().entries[id] ?? defaultValue); }, [id, defaultValue]);
  function update(event) {
    const text = event.target.value;
    setValue(text);
    try { saveRecord(id, text); setStatus('저장됨'); }
    catch { setStatus('저장할 수 없습니다. 작성 내용을 복사해 두세요.'); }
  }
  return <label className="note">{label}
    {multiline ? <textarea value={value} onChange={update} rows={4} /> : <input value={value} onChange={update} />}
    <small role="status">{status}</small>
  </label>;
}

export default function Notebook({ chapter }) {
  return <main className="reader">
    <aside className="toc"><details open><summary>이 장의 목차</summary><nav aria-label="장 안의 목차">
      {chapter.sections.map(section => <div key={section.id}><a href={`#${section.id}`}>{section.title}</a>
        <ul>{section.topics.map(topic => <li key={topic.id}><a href={`#${topic.id}`}>{topic.title}</a></li>)}</ul>
      </div>)}
    </nav></details></aside>
    <article className="reading"><header className="hero"><p>제{chapter.id}장</p><h1>{chapter.title}</h1>
      <p>작성 내용은 현재 브라우저에 저장됩니다.</p></header>
      {chapter.sections.map(section => <section key={section.id} id={section.id} className="paper">
        <h2>{section.title}</h2>
        {section.blocks.map((block, index) => block.field
          ? <Notes key={block.field} id={block.field} label={block.label} />
          : <div className="content-block" key={index} dangerouslySetInnerHTML={{__html: block.html}} />)}
        {section.id === 'lab' && <Notes id={`ch${chapter.id}:lab-note`} label="실습 기록과 다음 조치" />}
      </section>)}
    </article>
  </main>;
}
