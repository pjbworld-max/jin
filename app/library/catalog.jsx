'use client';

import Link from 'next/link';
import { useState } from 'react';

const groups = [
  { title:'안전문화와 방향 설정', first:1, last:4 },
  { title:'안전관리시스템 운영', first:5, last:8 },
  { title:'위험 인식과 작업 분석', first:9, last:12 },
  { title:'교육·평가와 안전정보', first:13, last:16 },
];

const normalize = value => value.normalize('NFKC').replace(/\s+/g, '').toLowerCase();

export default function LibraryCatalog({ chapters }) {
  const [query, setQuery] = useState('');
  const term = normalize(query);
  const matches = chapters.filter(ch => {
    if (/^(?:제)?\d{1,2}(?:장)?$/.test(term)) return ch.id === Number(term.match(/\d+/)[0]);
    return normalize(`제${ch.id}장 ${ch.title} ${ch.research}`).includes(term);
  });

  return <>
    <div className="library-search">
      <label htmlFor="library-query">장 제목·번호·키워드 검색</label>
      <div className="library-search-controls">
        <input id="library-query" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="예) 12장, JHA, 조직문화" />
        {query && <button type="button" onClick={() => setQuery('')}>검색 지우기</button>}
      </div>
      <p role="status">{term ? `검색 결과 ${matches.length}개` : `전체 ${chapters.length}장`}</p>
    </div>
    {!matches.length && <p className="paper">일치하는 장이 없습니다. 장 번호나 짧은 키워드로 검색해 보세요.</p>}
    {groups.map(group => {
      const items = matches.filter(ch => ch.id >= group.first && ch.id <= group.last);
      if (!items.length) return null;
      return <section className="library-group" data-group={group.first} key={group.first} aria-labelledby={`library-group-${group.first}`}>
        <div className="library-group-title"><h2 id={`library-group-${group.first}`}>{group.title}</h2><span>{group.first}–{group.last}장</span></div>
        <ul className="library-chapters">
          {items.map(ch => <li key={ch.id}><Link href={`/chapters/${ch.id}/`}>
            <span className="library-chapter-number">제{ch.id}장</span>
            <strong>{ch.title}</strong>
            <span className="library-chapter-arrow" aria-hidden="true">→</span>
          </Link></li>)}
        </ul>
      </section>;
    })}
  </>;
}
