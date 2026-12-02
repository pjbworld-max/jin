'use client';

import Link from 'next/link';
import { useState } from 'react';
import catalog from '../../content/catalog.json';

const categories = [
  { id:'culture', label:'안전문화·소통', chapters:[1,2,3,7,8] },
  { id:'management', label:'목표·시스템 운영', chapters:[4,5,6,11] },
  { id:'risk', label:'위험관리·직무재해분석', chapters:[9,10,12] },
  { id:'evaluation', label:'훈련·평가', chapters:[13,14] },
  { id:'records', label:'자료·콘텐츠', chapters:[15,16] },
];

function searchText(value) {
  return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g,'');
}

export default function ResearchTopics() {
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const selected = categories.find(item => item.id === category);
  const query = searchText(keyword);
  const chapterNumber = query.match(/^(?:제)?(\d{1,2})장?$/)?.[1];
  const chapters = catalog.filter(chapter => (!selected || selected.chapters.includes(chapter.id))
    && (chapterNumber ? chapter.id === Number(chapterNumber) : searchText(`${chapter.title} ${chapter.research}`).includes(query)));

  return <section className="paper" id="research-topics" aria-labelledby="research-topics-title">
    <h2 id="research-topics-title">교재에서 연구 주제 찾기</h2>
    <div className="task-filters" role="group" aria-label="연구 주제 분야">
      {[{id:'all',label:'전체'}, ...categories].map(({id,label}) =>
        <button type="button" key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}
    </div>
    <label className="note research-search">장 번호나 키워드
      <input type="search" placeholder="예) 12장, JHA, 안전문화" value={keyword} onChange={event => setKeyword(event.target.value)} />
    </label>
    <p className="basis-inline" role="status">{chapters.length}개 주제</p>
    {!chapters.length && <div className="actions"><p>조건에 맞는 주제가 없습니다.</p>
      <button type="button" onClick={() => {setCategory('all');setKeyword('');}}>전체 주제 보기</button></div>}
    <ul className="task-list research-topic-list">{chapters.map(chapter =>
      <li key={chapter.id}><Link href={`/chapters/${chapter.id}/#research`}>
        <span>{chapter.id}장 · {chapter.title}</span><strong>{chapter.research}</strong>
      </Link></li>)}</ul>
  </section>;
}
