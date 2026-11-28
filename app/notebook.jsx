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

const tocLabels = {
  summary: '핵심 개념', question: '복습과 응용', observation: '사례와 관찰',
  lab: '적용 실습', appendix: '그림·표·부록', connections: '장 간 연결', research: '논문 주제 예시',
};

function ChapterContents({ sections }) {
  const [expanded, setExpanded] = useState('');
  const [hash, setHash] = useState('');
  useEffect(() => {
    const sync = () => setHash(window.location.hash.slice(1));
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const current = sections.find(section => section.id === hash || section.topics.some(topic => topic.id === hash))?.id;
  return <aside className="toc">
    <p className="toc-title">이 장의 목차</p>
    <nav aria-label="장 안의 목차"><ul className="toc-sections">
      {sections.map(section => {
        const label = tocLabels[section.id] || section.title;
        const open = expanded === section.id;
        const panelId = `toc-topics-${section.id}`;
        return <li key={section.id} className="toc-group">
          <div className={`toc-row${current === section.id ? ' is-current' : ''}`}>
            <a href={`#${section.id}`} aria-current={hash === section.id ? 'location' : undefined}
              onClick={() => setExpanded('')}>{label}</a>
            {section.topics.length > 0 && <button type="button" aria-expanded={open} aria-controls={panelId}
              aria-label={`${label} 세부 목차 ${open ? '접기' : '펼치기'}`}
              onClick={() => setExpanded(open ? '' : section.id)}><span aria-hidden="true">{open ? '−' : '+'}</span></button>}
          </div>
          {section.topics.length > 0 && <ul id={panelId} className="toc-topics" hidden={!open}>
            {section.topics.map(topic => <li key={topic.id}><a href={`#${topic.id}`}
              aria-current={hash === topic.id ? 'location' : undefined}>{topic.title}</a></li>)}
          </ul>}
        </li>;
      })}
    </ul></nav>
  </aside>;
}

export default function Notebook({ chapter }) {
  return <main className="reader">
    <ChapterContents key={chapter.id} sections={chapter.sections} />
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
