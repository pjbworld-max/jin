import { safetyNewsDate } from './safety-news-date.mjs';

export const newsFeeds = [
  { url: 'https://www.mois.go.kr/gpms/view/jsp/rss/rss.jsp?ctxCd=1012', publisher: '행정안전부', kind: '보도자료' },
  { url: 'https://www.moel.go.kr/rss/policy.do', publisher: '고용노동부', kind: '정책자료' },
];

const topicRules = [
  { topic: 'training', match: /안전한국훈련|레디\s*코리아|재난\s*대비|재난\s*대응|대피\s*훈련|비상\s*훈련|합동\s*훈련|충돌\s*사고|침몰|전복\s*사고|인명\s*구조/, templates: ['drill', 'facility', 'general'] },
  { topic: 'industry', match: /산업\s*재해|중대\s*재해|산재\s*예방|산업\s*안전|안전\s*보건|건설현장|중대재해\s*사이렌|끼임\s*사고|추락\s*사고/, templates: ['site', 'maintenance', 'contractor', 'general'] },
  { topic: 'fire', match: /화재|소방|산불|폭발\s*사고|시설\s*안전|안전\s*점검/, templates: ['facility', 'maintenance', 'drill'] },
  { topic: 'disaster', match: /자연\s*재난|폭우|집중호우|대설|한파|지진|태풍|산사태|폭염|침수/, templates: ['facility', 'site', 'drill'] },
  { topic: 'practice', match: /안전\s*(관리|문화|교육|대책|조치)|재난\s*(관리|예방)|위험성\s*평가|사고\s*예방/, templates: ['general', 'site', 'facility'] },
];

const xmlEntities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function field(item, name) {
  const raw = item.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'))?.[1] ?? '';
  return raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, key) => {
    if (!key.startsWith('#')) return xmlEntities[key] ?? entity;
    const code = key[1].toLowerCase() === 'x' ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1));
    return code > 0 && code <= 0x10FFFF ? String.fromCodePoint(code) : entity;
  }).trim();
}

function publicationDate(raw) {
  const local = raw.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})$/);
  const korean = raw.match(/(\d{1,2})\s+(\d{1,2})월\s+(\d{4})\s+(\d{2}:\d{2}:\d{2})\s+KST$/);
  const timestamp = local ? `${local[1]}T${local[2]}+09:00` : korean
    ? `${korean[3]}-${korean[2].padStart(2, '0')}-${korean[1].padStart(2, '0')}T${korean[4]}+09:00`
    : raw;
  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? safetyNewsDate(date) : '';
}

export function parseSafetyFeed(xml, source) {
  if (!/<rss\b/i.test(xml) || !/<channel\b/i.test(xml)) throw new Error('Invalid RSS response');
  const entries = Array.from(xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi));
  if (!entries.length) throw new Error('Official feed returned an empty board');
  const expectedHost = new URL(source.url).hostname.replace(/^www\./, '');
  return entries.flatMap(([, entry]) => {
    const title = field(entry, 'title').replace(/\s+/g, ' ');
    const href = URL.parse(field(entry, 'link'));
    const published = publicationDate(field(entry, 'pubDate') || field(entry, 'dc:date'));
    const matching = topicRules.filter(({ match }) => match.test(title));
    if (!matching.length || !published || href?.protocol !== 'https:' || href.username || href.password
      || href.hostname.replace(/^www\./, '') !== expectedHost) return [];
    return [{
      id: href.href, title, href: href.href, published, publisher: source.publisher, kind: source.kind, live: true,
      topic: matching[0].topic, relatedTopics: matching.slice(1).map(rule => rule.topic),
      templates: [...new Set(matching.flatMap(rule => rule.templates))],
    }];
  });
}

export async function loadSafetyNews(fetchFeed = fetch) {
  const results = await Promise.allSettled(newsFeeds.map(async source => {
    const response = await fetchFeed(source.url, {
      cache: 'no-store', signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'Cache-Control': 'no-cache' },
    });
    if (!response.ok) throw new Error(`RSS status ${response.status}`);
    return parseSafetyFeed(await response.text(), source);
  }));
  return {
    checkedAt: new Date().toISOString(),
    sources: results.map((result, index) => ({ name: newsFeeds[index].publisher, ok: result.status === 'fulfilled' })),
    items: results.flatMap(result => result.status === 'fulfilled' ? result.value : []),
  };
}
