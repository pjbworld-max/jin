'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import catalog from '../../content/catalog.json';
import { filterSafetyNews, mergeSafetyNews, newsTopics, officialNewsSources } from '../../content/safety-news.mjs';
import { assessmentKey, assessmentTemplateLabel, decodeAssessment } from '../../lib/assessment.mjs';
import { readRecords } from '../../lib/records.mjs';
import { safetyNewsDate, safetyNewsTime } from '../../lib/safety-news-date.mjs';
import IllustratedHeader from '../illustrated-header';
import { BasisLink } from '../basis-links';

const refreshMs = 30 * 60 * 1000;

function NewsCard({ item, today }) {
  const chapter = catalog.find(chapter => chapter.id === item.chapter);
  return <article className="news-card" data-topic={item.topic}>
    <header>
      <p className="news-meta"><span>{item.kind}</span> {item.publisher} · 게시 <time dateTime={item.published}>{item.published}</time>
        {item.occurred && <> · 발생 <time dateTime={item.occurred}>{item.occurred}</time></>}</p>
      <p className="news-origin">{item.live ? '공식 소식 · 자동 수집' : '현장 점검 질문이 있는 선별 사례'}
        {item.published === today && <strong>오늘 게시</strong>}</p>
      <h3>{item.title}</h3>
      {item.facts && <p>{item.facts}</p>}
    </header>
    {item.question && <div className="news-field-check">
      <strong>우리 현장 점검 질문</strong>
      <p>{item.question}</p>
      <p className="news-evidence"><strong>확인할 근거</strong> {item.evidence}</p>
    </div>}
    <div className="news-card-links">
      <a href={item.href} target="_blank" rel="noreferrer">{item.sourceLabel ?? '공식 원문 보기'} <span aria-hidden="true">↗</span></a>
      {chapter && <Link href={`/chapters/${chapter.id}/#summary`}>제{chapter.id}장 · {chapter.title}</Link>}
      <Link href="/improvement/#improvement-checklist">개선 체크리스트</Link>
    </div>
  </article>;
}

export default function SafetyNews() {
  const [topic, setTopic] = useState('all');
  const [query, setQuery] = useState('');
  const [assessment, setAssessment] = useState(null);
  const [relatedOnly, setRelatedOnly] = useState(false);
  const [today, setToday] = useState('');
  const [loading, setLoading] = useState(true);
  const [feed, setFeed] = useState({ items: [], sources: [], checkedAt: '', error: false });
  const request = useRef(null);
  const lastAttempt = useRef(0);
  const lastDate = useRef('');

  const refresh = useCallback(async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    lastAttempt.current = Date.now();
    lastDate.current = safetyNewsDate();
    setToday(lastDate.current);
    setLoading(true);
    try {
      const response = await fetch('/api/safety-news/', { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error('Safety news request failed');
      const result = await response.json();
      if (controller.signal.aborted) return;
      setFeed(previous => {
        const checked = new Set(result.sources.filter(source => source.ok).map(source => source.name));
        return {
          ...result, error: false,
          checkedAt: checked.size ? result.checkedAt : previous.checkedAt,
          items: [...result.items, ...previous.items.filter(item => !checked.has(item.publisher))],
        };
      });
    } catch {
      if (!controller.signal.aborted) setFeed(previous => ({ ...previous, error: true }));
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const saved = decodeAssessment(readRecords().entries[assessmentKey]);
    setAssessment(saved);
    void refresh();
    function checkWhenVisible() {
      if (document.visibilityState !== 'visible') return;
      const date = safetyNewsDate();
      setToday(date);
      if (date !== lastDate.current || Date.now() - lastAttempt.current >= refreshMs) void refresh();
    }
    const timer = window.setInterval(checkWhenVisible, 60_000);
    document.addEventListener('visibilitychange', checkWhenVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', checkWhenVisible);
      request.current?.abort();
      request.current = null;
    };
  }, [refresh]);

  const hasTemplate = Boolean(assessment?.scope.trim() && assessment.template);
  const items = filterSafetyNews({ topic, query, template: relatedOnly ? assessment.template : '', items: mergeSafetyNews(feed.items) });
  const connected = feed.sources.filter(source => source.ok).map(source => source.name);
  const unavailable = feed.sources.filter(source => !source.ok).map(source => source.name);
  const todayCount = new Set(feed.items.filter(item => connected.includes(item.publisher) && item.published === today)
    .map(item => `${item.publisher}:${item.title}`)).size;
  const publicQuery = newsTopics[topic]?.newsQuery ?? '산업재해 재난 안전 예방';
  const newsSearch = `https://search.naver.com/search.naver?where=news&query=${encodeURIComponent(publicQuery)}`;

  return <>
    <IllustratedHeader theme="news">
      <p>안전나침반</p>
      <h1>안전소식·사례</h1>
      <p>사고·재난 사례를 읽고, 우리 현장에서 확인할 항목을 찾아보세요.</p>
      {today && <p className="news-review-date">오늘 한국시간 <time dateTime={today}>{today}</time></p>}
    </IllustratedHeader>
    <section className="paper news-refresh" aria-label="공식 소식 자동 갱신">
      <div role="status">
        <strong>{loading ? '공식 소식 확인 중' : feed.error || !connected.length ? '공식 소식을 가져오지 못했습니다'
          : todayCount ? `오늘 게시된 공식 소식 ${todayCount}건` : '연결된 출처에 오늘 게시된 안전소식이 없습니다'}</strong>
        {feed.checkedAt && <p>마지막 확인 <time dateTime={feed.checkedAt}>{safetyNewsTime(feed.checkedAt)}</time> · 한국시간</p>}
        {!loading && !feed.error && connected.length > 0 && <p>확인한 출처 {connected.join(' · ')}</p>}
        {!loading && !feed.error && unavailable.length > 0 && <p>확인하지 못한 출처 {unavailable.join(' · ')}</p>}
        {!loading && (feed.error || unavailable.length > 0) && <p>선별 사례와 이 화면에서 앞서 불러온 자료를 계속 볼 수 있습니다.</p>}
      </div>
      <button type="button" className="button" onClick={refresh} disabled={loading}>지금 새로고침</button>
    </section>
    <section className="paper news-controls" aria-labelledby="news-filter-title">
      <h2 id="news-filter-title">주제별로 보기</h2>
      <div className="news-topics" role="group" aria-label="소식 주제">
        <button type="button" onClick={() => setTopic('all')} aria-pressed={topic === 'all'}>전체</button>
        {Object.entries(newsTopics).map(([id, {label}]) =>
          <button type="button" key={id} onClick={() => setTopic(id)} aria-pressed={topic === id}>{label}</button>)}
      </div>
      <div className="news-search">
        <label htmlFor="news-keyword">소식·사례 검색</label>
        <input id="news-keyword" type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="예: 대피, 한파, 끼임" />
      </div>
      {hasTemplate ? <label className="news-related">
        <input type="checkbox" checked={relatedOnly} onChange={event => setRelatedOnly(event.target.checked)} />
        내 진단 관련 자료만 보기 <small>{assessmentTemplateLabel(assessment)}</small>
      </label> : assessment && <p className="news-filter-note">
        <Link href="/assessment/">자가진단에서 점검 범위 선택하기</Link> · 범위를 선택하면 관련 사례만 볼 수 있습니다.
      </p>}
    </section>
    <section className="news-results" aria-labelledby="news-results-title">
      <div className="news-results-heading">
        <h2 id="news-results-title">공식 소식과 선별 사례</h2>
        <span role="status">{items.length}건 · 게시일 최신순</span>
      </div>
      {items.length > 0 ? <div className="news-grid">{items.map(item => <NewsCard key={item.id} item={item} today={today} />)}</div> :
        <div className="paper news-empty"><p>이 조건에 맞는 소식이나 사례가 없습니다.</p>
          <button type="button" onClick={() => { setTopic('all'); setQuery(''); setRelatedOnly(false); }}>전체 자료 보기</button>
        </div>}
    </section>
    <section className="paper news-more">
      <h2>새로 올라온 자료 더 보기</h2>
      <p className="basis-inline"><BasisLink section="news">안전소식 출처를 확인하는 기준</BasisLink></p>
      <p>기관별 게시판의 새 글을 바로 확인할 수 있습니다. 관련 뉴스 검색에는 선택한 주제의 공용 검색어를 사용합니다.</p>
      <ul>{officialNewsSources.map(({name, href}) =>
        <li key={href}><a href={href} target="_blank" rel="noreferrer">{name} <span aria-hidden="true">↗</span></a></li>)}
        <li><a href={newsSearch} target="_blank" rel="noreferrer">
          {topic === 'all' ? '관련 뉴스 검색' : `${newsTopics[topic].label} 관련 뉴스 검색`} <span aria-hidden="true">↗</span>
        </a></li>
      </ul>
    </section>
  </>;
}
