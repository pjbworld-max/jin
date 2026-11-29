// 게시일 기준으로 조회한다. 조사보고서는 사고 발생일도 별도로 기록한다.

export const newsTopics = {
  industry: { label: '산업재해', newsQuery: '산업재해 현장 안전 사고 예방' },
  fire: { label: '화재·시설', newsQuery: '시설 화재 예방 대피 안전점검' },
  disaster: { label: '자연재난', newsQuery: '대설 한파 자연재난 현장 대응' },
  training: { label: '재난대응·훈련', newsQuery: '재난대응 안전한국훈련 레디코리아 합동훈련' },
  practice: { label: '예방·개선', newsQuery: '재난 대응 훈련 안전관리 우수사례' },
};

const labor = '고용노동부';
const interior = '행정안전부';
const interiorRelease = id => `https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000008&nttId=${id}`;
const laborPost = id => `https://www.moel.go.kr/policy/policydata/view.do?bbs_seq=${id}`;
const investigationList = 'https://portal.kosha.or.kr/archive/disaster-case/disaster-report';

export const officialNewsSources = [
  { name: '고용노동부 정책자료실', href: 'https://www.moel.go.kr/policy/policydata/list.do?pageindex=178' },
  { name: '안전보건공단 재해조사보고서', href: investigationList },
  { name: '행정안전부 보도자료', href: 'https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardList.do?bbsId=BBSMSTR_000000000008' },
  { name: '행정안전부 재난대비훈련 안내', href: 'https://www.mois.go.kr/frt/sub/a06/b11/disasterTraining/screen.do' },
  { name: '국민안전24 재난정보', href: 'https://www.safekorea.go.kr/' },
];

export const safetyNews = [
  {
    id: 'winter-construction-2026', title: '동절기 건설현장 안전보건 길잡이',
    topic: 'practice', kind: '예방자료', publisher: labor, published: '2026-11-27',
    href: laborPost('20261100963'), templates: ['site', 'contractor'], chapter: 9,
    facts: '고용노동부가 동절기 건설현장 안전보건 길잡이와 핵심안전수칙을 함께 공개했습니다.',
    question: '강설이나 결빙으로 현장 조건이 바뀌면 작업조건을 다시 확인할 사람과 시점이 정해져 있나요?',
    evidence: '작업 전 회의 기록, 작업조건 변경 시 위험성평가 기록',
  },
  {
    id: 'ready-korea-tunnel-2026', title: '레디 코리아 · 터널 연쇄 추돌·화재 합동 대응훈련',
    topic: 'training', relatedTopics: ['fire'], kind: '훈련 사례', publisher: interior, published: '2026-11-25',
    href: interiorRelease(131221), templates: ['drill', 'facility'], chapter: 13,
    facts: '사패산터널 일원에서 연쇄 추돌과 화재 상황을 가정하고, 시설 운영기관과 소방·경찰 등이 진입 통제와 대피 안내, 기관 간 상황 공유를 연습했습니다.',
    question: '주 출입구를 이용할 수 없을 때 대체 대피로를 누가 안내하고, 대피 인원 확인 결과를 어디에 보고하나요?',
    evidence: '대피 유도 역할표, 상황전파 시각과 인원 확인이 남은 훈련 기록',
  },
  {
    id: 'safe-korea-daegu-2026', title: '안전한국훈련 · 대구 안심역 차량기지 현장',
    topic: 'training', kind: '훈련 참관기', publisher: '대한민국 정책브리핑', published: '2026-11-04',
    href: 'https://www.korea.kr/news/reporterView.do?newsId=148974864', templates: ['drill', 'facility'], chapter: 8,
    facts: '국민체험단으로 참여한 정책기자단이 10월 29일 대구교통공사 안심역 차량기지에서 진행된 하반기 안전한국훈련 현장을 소개했습니다.',
    question: '시설을 처음 방문한 사람도 훈련 안내를 듣고 집결지를 찾을 수 있는지 참관자와 함께 확인했나요?',
    evidence: '참관자 의견, 안내 표지 위치, 훈련 직후 개선 의견 기록',
  },
  {
    id: 'cold-shelter-practice-2026', title: '한파쉼터 운영과 취약계층 보호 우수사례',
    topic: 'practice', kind: '우수사례', publisher: interior, published: '2026-11-19',
    href: interiorRelease(131087), templates: ['facility', 'drill', 'general'], chapter: 8,
    facts: '행정안전부가 주민이 이용하기 쉬운 한파쉼터 운영, 취약계층 지원, 민관협력 등 지방정부 사례를 정리해 배포했습니다.',
    question: '현장 직원과 방문자가 쉼터 위치, 이용 시간, 문의처를 현장에서 쉽게 확인할 수 있나요?',
    evidence: '안내 표지와 운영시간을 대조한 기록, 이용자 안내 경로',
  },
  {
    id: 'winter-preparedness-2026', title: '대설·한파 대비 관계기관 점검회의',
    topic: 'disaster', kind: '대응 소식', publisher: interior, published: '2026-11-13',
    href: interiorRelease(130923), templates: ['facility', 'drill', 'site', 'general'], chapter: 10,
    facts: '행정안전부가 지방정부·공공기관과 취약 구조물 점검, 제설 사각지대, 한파쉼터 운영 등 겨울철 준비 상황을 확인했습니다.',
    question: '제설이 어려운 출입구나 경사로가 시설 점검표에 표시되어 있고, 야간에 연락할 대체 담당자를 알 수 있나요?',
    evidence: '취약 구역 위치도, 제설·통제 담당자와 교대 인계 기록',
  },
  {
    id: 'october-siren-2026', title: '10월 중대재해 발생 알림 모음',
    topic: 'industry', kind: '초기 사고 알림', publisher: labor, published: '2026-11-02',
    href: laborPost('20261100041'), templates: ['maintenance', 'site', 'contractor', 'general'], chapter: 12,
    facts: '고용노동부가 10월에 공유한 산업재해 발생 알림을 건설·제조·기타 업종별로 제공했습니다. 동종 사고의 예방을 위한 알림 자료입니다.',
    question: '우리와 비슷한 작업 사례 한 건을 골랐을 때, 해당 위험이 직무재해분석(JHA)의 어느 단계에 기록되어 있나요?',
    evidence: '해당 작업 순서, 기존 JHA의 위험요인과 통제 조치',
  },
  {
    id: 'winter-fire-2026', title: '다중이용시설 겨울철 화재 예방·대응 점검',
    topic: 'fire', kind: '예방 소식', publisher: interior, published: '2026-10-28',
    href: interiorRelease(130561), templates: ['facility', 'maintenance', 'drill'], chapter: 14,
    facts: '행정안전부와 관계기관이 겨울철 화재취약시설의 합동점검과 현장 대응 준비를 논의했습니다.',
    question: '직원이 최근 합동점검에서 지적된 피난 통로 문제의 조치 결과와 재확인 날짜를 찾을 수 있나요?',
    evidence: '피난 통로 점검표, 시정조치 기록과 현장 확인 결과',
  },
  {
    id: 'safe-korea-heritage-2026', title: '안전한국훈련 · 평창 월정사 산불 확산 대응',
    topic: 'training', relatedTopics: ['disaster'], kind: '훈련 사례', publisher: '국가유산청', published: '2026-10-28',
    href: 'https://www.korea.kr/briefing/pressReleaseView.do?newsId=156786737', templates: ['drill', 'facility'], chapter: 3,
    facts: '국가유산청은 평창 월정사 주변에서 산불이 확산되는 복합재난을 가정해 국가유산 보호와 현장 대응체계를 점검하는 훈련을 공개했습니다.',
    question: '산불이 시설 쪽으로 번지는 가정에서 외부 기관에 누가, 어떤 순서로 상황을 알리는지 직접 확인했나요?',
    evidence: '기관별 연락·역할표, 상황 전파와 수신 확인 시각이 담긴 기록',
  },
  {
    id: 'safe-korea-fall-2026', title: '2026년 하반기 재난대응 안전한국훈련',
    topic: 'training', kind: '훈련 시행 안내', publisher: interior, published: '2026-10-19',
    href: interiorRelease(130281), templates: ['drill', 'facility', 'general'], chapter: 14,
    facts: '행정안전부 발표에 따르면 10월 19~30일 중앙·지방정부와 공공기관 등 236개 기관이 참여하는 훈련을 편성했습니다. 산불, 공연장 재난, 인파 사고 등을 가정해 대피와 기관 간 협업을 점검하는 계획입니다.',
    question: '훈련에서 드러난 문제 한 건을 골라 매뉴얼 수정 담당자, 기한, 다음 훈련의 재확인 기준을 정했나요?',
    evidence: '훈련 평가표, 매뉴얼 개정 이력, 개선조치 이행 점검표',
  },
  {
    id: 'cheongdo-2023-report', title: '경북 청도 천공기 끼임 사고 조사보고서',
    topic: 'industry', kind: '조사보고서', publisher: '안전보건공단 산업안전포털',
    occurred: '2023-12-08', published: '2026-10-06',
    href: investigationList, sourceLabel: '조사보고서 목록에서 제목 찾기',
    templates: ['maintenance', 'site', 'contractor'], chapter: 12,
    facts: '2023년에 발생한 건설업 끼임 사고의 조사보고서가 2026년 10월에 게시됐습니다. 원문 목록에서 사고 제목을 찾아 보고서를 확인할 수 있습니다.',
    question: '설비가 움직일 수 있는 구역에서 비정형 작업을 시작하기 전에, 승인된 절차에 따라 작업 조건을 확인하는 담당자가 정해져 있나요?',
    evidence: '작업계획서, 실제 설비 상태와 작업허가 조건을 대조한 기록',
  },
];

export function filterSafetyNews({ topic = 'all', template = '', query = '', items = safetyNews } = {}) {
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const keyword = normalize(query);
  return items.filter(item =>
    (topic === 'all' || item.topic === topic || item.relatedTopics?.includes(topic)) &&
    (!template || item.templates.includes(template)) &&
    [item.title, item.facts, item.kind, item.publisher, ...[item.topic, ...(item.relatedTopics ?? [])].map(key => newsTopics[key].label)]
      .some(text => normalize(text ?? '').includes(keyword))
  ).sort((first, second) => second.published.localeCompare(first.published));
}

export function mergeSafetyNews(liveItems) {
  const seenLinks = new Set(safetyNews.map(item => item.href));
  const titleKey = item => `${item.publisher}:${item.title.normalize('NFKC').replace(/\s+/g, '')}`;
  const seenTitles = new Set(liveItems.filter(item => seenLinks.has(item.href)).map(titleKey));
  const live = [...liveItems].sort((first, second) => second.published.localeCompare(first.published));
  // Keep the editorial interpretation when its source shares the same link.
  const fresh = live.filter(item => {
    const title = titleKey(item);
    const duplicate = seenLinks.has(item.href) || seenTitles.has(title);
    seenLinks.add(item.href);
    seenTitles.add(title);
    return !duplicate;
  });
  return [...fresh, ...safetyNews];
}
