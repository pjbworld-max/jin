import { scopeProfiles } from './assessment-profiles.mjs';

export const assessmentKey = 'assessment:system-v1';
// 앱 내부의 개선 우선순위. 완결된 0~100점 자가진단 결과에만 적용한다.
export const assessmentScoreLevels = [
  { id:'monitor', label:'관심', min:85, max:100, guidance:'현재 관리 수준을 유지하면서 남은 보완 항목을 확인하세요.' },
  { id:'caution', label:'주의', min:70, max:84, guidance:'점수가 낮은 영역에서 보완할 항목 한 가지를 먼저 정하세요.' },
  { id:'alert', label:'경계', min:50, max:69, guidance:'실행이 확인되지 않은 항목부터 살피고, 담당자와 확인 기한을 정하세요.' },
  { id:'critical', label:'심각', min:0, max:49, guidance:'점검 결과를 현장 책임자와 공유하고, 우선 확인할 항목과 조치 담당자를 정하세요.' },
];

export function assessmentScoreLevel(score) {
  if (!Number.isInteger(score)) return null;
  return assessmentScoreLevels.find(({min, max}) => score >= min && score <= max) ?? null;
}

export const domains = [
  {id:'lead', name:'경영진 리더십', follow:[4,7], action:'안전목표별 결정권자, 필요한 자원과 검토일을 지정하세요.', items:[
    {
      question: '안전 목표에 담당자와 기한이 정해져 있습니까?',
      check: '현재 목표에 담당 역할과 완료 기한이 각각 적혀 있는지 확인하세요.',
      example: '올해 개선계획의 통로 점검 목표에 시설관리팀과 6월 30일 완료 기한이 적혀 있음.',
      sources: {plan:'목표별 담당·기한이 적힌 안전계획', register:'담당·기한이 등록된 목표관리표'},
    },
    {
      question: '안전 문제를 해결하는 데 필요한 시간이나 예산을 결정한 기록이 있습니까?',
      check: '필요 자원과 함께 실제로 승인하거나 배정한 내역을 찾으세요.',
      example: '4월 승인 문서에서 이동식 조명 교체 예산과 설치 작업 시간을 배정함.',
      sources: {approval:'시간·예산 승인 문서', allocation:'예산 또는 작업시간 배정 내역'},
    },
    {
      question: '경영진이 미완료 조치와 주요 변경사항을 검토한 기록이 있습니까?',
      check: '경영진이 지연 과제나 변경사항을 확인한 뒤 어떤 결정을 내렸는지 살펴보세요.',
      example: '5월 경영회의록에 미완료 난간 보수 건의 지연 사유와 변경 기한이 남아 있음.',
      sources: {minutes:'변경·미완료 안건이 담긴 경영회의록', decision:'경영진 검토·결정 기록'},
    },
  ]},
  {id:'people', name:'직원 참여', follow:[3,8], action:'최근 직원 제안 한 건을 골라 접수·회신·조치가 이어졌는지 확인하세요.', items:[
    {
      question: '직원이 이용할 수 있는 위험 제보나 안전 제안 경로가 있습니까?',
      check: '점검 대상 직원이 제보 경로를 알고 실제로 접속하거나 이용할 수 있는지 확인하세요.',
      example: '현장 게시판의 제보 안내를 따라 직원 계정으로 접수 화면을 열어 봄.',
      sources: {access:'직원 계정으로 제보 창구 이용 확인', contact:'안내된 신고 연락처의 접수 확인'},
    },
    {
      question: '작업자가 위험 확인과 개선책 논의에 참여한 사례가 있습니까?',
      check: '작업자가 직접 낸 의견과 그 의견이 논의된 내용을 확인하세요.',
      example: '창고 작업자가 현장 점검에서 시야를 가리는 적재 위치를 지적했고 재배치 안을 함께 논의함.',
      sources: {inspection:'작업자 의견이 담긴 합동점검표', discussion:'작업자와 개선책을 논의한 기록'},
    },
    {
      question: '제안한 직원이 처리 결과와 이유를 확인할 수 있습니까?',
      check: '제보 접수 알림 이후 채택·보류 등 처리 결과와 사유가 제안자에게 전달됐는지 확인하세요.',
      example: '제안 처리대장에서 미끄럼 방지 개선의 채택 사유와 제안자 회신 날짜를 함께 확인함.',
      sources: {reply:'처리 결과와 사유가 담긴 회신', history:'제안자에게 회신한 처리 이력'},
    },
  ]},
  {id:'identify', name:'위험요인 파악과 평가', follow:[9,12], action:'최근 변경된 업무 한 건의 작업 단계와 위험평가 기록을 대조하세요.', items:[
    {
      question: '현재 작업의 위험요인과 영향을 받는 사람이 기록되어 있습니까?',
      check: '현재 작업 단계를 기준으로 어떤 위험이 있으며 누가 노출되는지 확인하세요.',
      example: '시설 순찰 평가표에 젖은 계단의 미끄럼 위험과 순찰자·이용객의 노출이 기록됨.',
      sources: {risk:'위험요인·노출 대상이 적힌 평가표', analysis:'작업 단계별 직무재해분석(JHA) 기록'},
    },
    {
      question: '업무나 작업 조건이 바뀔 때 기존 평가를 다시 검토합니까?',
      check: '최근 바뀐 설비·동선·절차를 하나 골라 평가표에서 달라진 내용을 확인하세요.',
      example: '자재 반입 동선을 변경한 뒤 개정한 평가표에 보행자와 운반장비의 교차 지점을 추가함.',
      sources: {revision:'변경 전후 위험성평가 개정 이력', review:'설비·절차 변경 시 위험 재검토 기록'},
    },
    {
      question: '현장 관찰과 작업자 의견이 평가에 반영된 사례가 있습니까?',
      check: '관찰과 작업자 의견이 위험요인이나 평가 판단에 어떻게 반영됐는지 비교하세요.',
      example: '교대 시간 현장 관찰과 작업자 의견을 바탕으로 평가표에 출입구 혼잡 위험을 추가함.',
      sources: {comparison:'현장 관찰·작업자 의견과 평가표 대조', revision:'관찰과 의견의 반영이 표시된 개정 이력'},
    },
  ]},
  {id:'control', name:'예방과 통제', follow:[10,12], action:'최근 정한 대책 한 건의 담당자·기한과 현장 적용 증거를 확인하세요.', items:[
    {
      question: '개선대책마다 적용 책임자와 기한이 정해져 있습니까?',
      check: '점검 범위의 개선대책 목록에서 책임자와 적용 기한이 항목별로 연결돼 있는지 확인하세요.',
      example: '조치대장에 계단 조명 보완 건의 담당 역할과 완료 예정일이 함께 등록돼 있음.',
      sources: {register:'대책별 책임자·기한이 적힌 조치대장', assignment:'책임자·적용 기한이 적힌 작업 지시'},
    },
    {
      question: '정해진 대책이 실제 업무에서 적용되는지 확인합니까?',
      check: '완료 표시가 붙은 대책을 골라 작업 중 그 대책이 사용되는지 확인하세요.',
      example: '현장을 관찰해 설치된 분리 통로로 보행자가 이동하는 모습을 확인하고 점검표에 기록함.',
      sources: {observation:'실제 작업에서 대책 사용을 직접 관찰', inspection:'대책 적용 상태가 적힌 현장점검표'},
    },
    {
      question: '대책 적용 뒤에도 남은 위험과 예외 상황을 다시 검토합니까?',
      check: '조치 후 후속 평가에서 통상 작업과 예외 작업에 남은 위험을 확인하세요.',
      example: '통로 분리 후 재점검 기록에 대형 자재 반입 시 교차 위험이 남는다고 기록함.',
      sources: {residual:'잔여 위험·예외 작업을 기록한 재평가표', inspection:'예외 상황까지 확인한 후속 점검 기록'},
    },
  ]},
  {id:'training', name:'교육과 훈련', follow:[12,13], action:'한 직무의 기대 행동과 실제 수행을 비교해 교육 또는 업무 개선 필요를 판단하세요.', items:[
    {
      question: '직무별로 필요한 안전 행동과 현재 수행 수준을 비교합니까?',
      check: '해당 직무의 기대 행동과 실제 관찰 결과를 같은 항목으로 대조하세요.',
      example: '시설점검 담당자의 기대 행동 중 ‘이상 발견 시 보고’를 선정해 모의 상황에서 수행 여부를 관찰함.',
      sources: {comparison:'기대 행동과 실제 수행을 비교한 평가표', observation:'직무 기준과 수행 관찰 기록 대조'},
    },
    {
      question: '작업 조건과 경험 수준에 맞춘 교육이나 실습을 제공합니까?',
      check: '교육 내용이나 실습이 현장의 작업 조건과 참여자의 경험에 따라 달라지는지 확인하세요.',
      example: '신규 직원은 선임과 순찰 동선을 실습하고, 숙련 직원은 예외 상황 보고를 연습한 기록이 있음.',
      sources: {course:'직무·숙련도별 교육 실시 기록', practice:'현장 조건을 반영한 실습 참여 기록'},
    },
    {
      question: '교육 이후 필요한 행동을 실제로 수행하는지 확인합니까?',
      check: '교육 후 실제 작업이나 모의 상황에서 목표 행동을 관찰한 기록을 확인하세요.',
      example: '보고 훈련 2주 뒤 모의 점검에서 담당자가 발견 장소·시간·상황을 빠짐없이 전달하는지 기록함.',
      sources: {followup:'교육 후 실제 작업 수행 관찰', simulation:'교육 후 모의 수행 평가표'},
    },
  ]},
  {id:'review', name:'효과성 평가와 개선', follow:[6,14], action:'종결된 과제 한 건의 조치 기록과 재발 또는 효과 확인 기록을 대조하세요.', items:[
    {
      question: '평가 시 문서 기록과 실제 현장 관찰을 대조합니까?',
      check: '문서에 적힌 기준이나 기록이 현장 상태와 일치하는지 확인하고 차이를 남기세요.',
      example: '대피로 점검표에 이상 없음으로 적혔으나 현장에서 적치물이 발견돼 차이를 평가 기록에 남김.',
      sources: {comparison:'문서와 현장 관찰을 대조한 점검표', finding:'기록과 현장의 일치 여부를 적은 평가 기록'},
    },
    {
      question: '평가에서 발견한 문제의 담당자, 기한과 후속조치를 기록합니까?',
      check: '발견한 문제에서 조치 내용과 담당 역할, 기한을 한 흐름으로 추적할 수 있는지 확인하세요.',
      example: '평가 지적사항 대장에 출입구 적치물 제거, 시설담당, 5월 20일 조치 및 재확인을 등록함.',
      sources: {register:'담당·기한·후속조치가 적힌 지적사항 대장', plan:'지적사항별 담당·기한이 적힌 조치계획'},
    },
    {
      question: '조치가 끝난 뒤 효과를 확인하고 결과를 다음 평가에 반영합니까?',
      check: '조치 이후 같은 문제가 줄었는지 확인하고 다음 평가 기준이나 일정의 변경을 살펴보세요.',
      example: '적치물 제거 후 4주간 재발을 확인했고 다음 평가에 혼잡 시간대 통로 관찰 항목을 추가함.',
      sources: {review:'효과 확인 결과가 반영된 다음 평가표', tracking:'재발 추적 결과와 다음 평가계획 대조'},
    },
  ]},
];

export const options = [
  ['', '선택하세요'], ['0', '미실행', '미실행'],
  ['1', '일부 실행 또는 근거 불충분', '일부 실행·근거 부족'],
  ['2', '실행 및 근거 확인', '실행 확인'], ['unknown', '확인할 자료 없음', '판단 어려움'],
];

export const assessmentTemplates = [
  ...Object.entries(scopeProfiles).map(([id, {label}]) => ({id, label})),
  {id:'general',label:'부서 안전관리 전반'},
];
export const scopeOptions = assessmentTemplates.map(({label}) => label);

const scopedDomains = Object.fromEntries(Object.entries(scopeProfiles).map(([id, profile]) => [
  id, domains.map((domain, index) => {
    const [name, questions] = profile.areas[index];
    const items = questions.map(([question, one, two, action]) => ({
      question, sources:{one, two}, action, check:`실제로 확인한 자료나 관찰을 기준으로 답하세요. 예: ${one} 또는 ${two}.`,
    }));
    return {...domain, name, items, action:items[0].action};
  }),
]));

export function assessmentDomains(record) {
  return Object.hasOwn(scopedDomains, record.template) ? scopedDomains[record.template] : domains;
}

export function assessmentTemplateLabel(record) {
  return assessmentTemplates.find(({id}) => id === record.template)?.label ?? '공통 문항(기존 양식)';
}

export function assessmentDraftKey(record) {
  return `assessment:draft-${record.template || 'legacy'}${record.custom ? '-custom' : ''}`;
}

export function blankAssessment() {
  return {version:1, scope:'', date:'', template:'', custom:false, answers:{}, evidence:{}, evidenceChecks:{}, rewardCounted:false, attempt:''};
}

export function hasAssessmentInput(record) {
  return Boolean(record.date || Object.values(record.answers).some(Boolean) ||
    Object.values(record.evidence).some(value => value.trim()) ||
    Object.values(record.evidenceChecks).some(checks => checks.length > 0));
}

export function restartAssessment(entries) {
  const current = decodeAssessment(entries[assessmentKey]);
  const {scope, template, custom} = current;
  const next = {...blankAssessment(), scope, template, custom};
  const updated = {...entries, [assessmentKey]:JSON.stringify(next)};
  delete updated[assessmentDraftKey(current)];
  return {record:next, entries:updated};
}

export function decodeAssessment(raw) {
  const clean = blankAssessment();
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1) return clean;
    if (assessmentTemplates.some(({id}) => id === data.template)) clean.template = data.template;
    clean.custom = data.custom === true;
    clean.rewardCounted = data.rewardCounted === true;
    if (typeof data.attempt === 'string' && /^[0-9a-f]{32}$/.test(data.attempt)) clean.attempt = data.attempt;
    for (const field of ['scope', 'date']) {
      if (typeof data[field] === 'string') clean[field] = data[field].slice(0, 100);
    }
    for (const domain of assessmentDomains(clean)) {
      for (let i=0; i<domain.items.length; i++) {
        const id = `${domain.id}-${i}`;
        if (options.slice(1).some(([value]) => value === data.answers?.[id])) clean.answers[id] = data.answers[id];
        if (typeof data.evidence?.[id] === 'string') clean.evidence[id] = data.evidence[id].slice(0, 300);
        const checks = data.evidenceChecks?.[id];
        if (Array.isArray(checks)) {
          const allowed = Object.keys(domain.items[i].sources).filter(key => checks.includes(key));
          if (allowed.length) clean.evidenceChecks[id] = allowed;
        }
      }
    }
  } catch {}
  return clean;
}

export function evidenceText(record, id, item) {
  const checks = record.evidenceChecks?.[id] ?? [];
  const sources = ['1','2'].includes(record.answers[id])
    ? Object.entries(item.sources).filter(([key]) => checks.includes(key)).map(([,label]) => label)
    : [];
  return [...sources, record.evidence[id]?.trim()].filter(Boolean).join(' · ');
}

export function assess(record) {
  const rows = assessmentDomains(record).map(domain => {
    const ratings = domain.items.map((item, i) => {
      const id = `${domain.id}-${i}`;
      const choice = record.answers[id];
      const evidence = choice === '2' && Boolean(evidenceText(record, id, item));
      return {
        answered: Boolean(choice),
        score: choice === '2' ? (evidence ? 2 : null) : ['0','1'].includes(choice) ? Number(choice) : null,
        missingEvidence: choice === '2' && !evidence,
      };
    });
    const assessed = ratings.filter(item => item.score !== null);
    const points = assessed.reduce((sum, item) => sum + item.score, 0);
    const complete = assessed.length === ratings.length;
    const score = complete ? Math.round(100 * points / (ratings.length * 2)) : null;
    const firstGap = ratings.findIndex(rating => rating.score !== 2);
    const action = domain.items[firstGap]?.action ?? domain.action;
    return {...domain, action, score, assessed:assessed.length, points,
      answered:ratings.filter(item => item.answered).length,
      missingEvidence:ratings.filter(item => item.missingEvidence).length,
      gaps:assessed.filter(item => item.score < 2).length,
      status:!complete ? '확인 필요' : score === 100 ? '근거 확인' : score >= 67 ? '보완 권장' : '우선 검토'};
  });
  const size = rows.reduce((sum, row) => sum + row.items.length, 0);
  const assessed = rows.reduce((sum,row) => sum + row.assessed, 0);
  const points = rows.reduce((sum,row) => sum + row.points, 0);
  const scoredOnly = assessed ? Math.round(points / (assessed * 2) * 100) : null;
  const total = assessed === size ? scoredOnly : null;
  const pending = rows.flatMap(row => row.items.flatMap((item, index) => {
    const id = `${row.id}-${index}`;
    const answer = record.answers[id];
    const reason = !answer ? '미응답' : answer === 'unknown' ? '모르겠어요' :
      answer === '2' && !evidenceText(record, id, item) ? '예 · 근거 미입력' : '';
    return reason ? [{id, question:item.question, area:row.name, reason}] : [];
  }));
  return {rows, size, assessed, total, scoredOnly, pending};
}

export function reportText(record, result) {
  const level = assessmentScoreLevel(result.total);
  const evidenceLines = result.rows.flatMap(row => row.items.flatMap((item, i) => {
    const id = `${row.id}-${i}`;
    const evidence = record.answers[id] && evidenceText(record, id, item);
    return evidence ? [`- ${row.name} ${i + 1}번 · ${item.question}\n  ${evidence}`] : [];
  }));
  return [
    '안전관리시스템 자가점검',
    `점검 범위: ${record.scope || '미입력'}`,
    `문항 양식: ${assessmentTemplateLabel(record)}`,
    `기준일: ${record.date || '미입력'}`,
    `평가된 항목: ${result.assessed}/${result.size}`,
    `종합 점수: ${result.total === null ? '전체 평가 후 산출' : result.total + '/100'}`,
    ...(level ? [`자가진단 개선 단계: ${level.label} (${level.min}~${level.max}점)`, `권장 조치: ${level.guidance}`] : []),
    ...(result.total === null && result.scoredOnly !== null ? [`참고 점수: ${result.scoredOnly}/100 (평가된 ${result.assessed}문항만 반영)`] : []),
    ...result.rows.map(row => `- ${row.name}: ${row.status} · ${row.assessed}/${row.items.length}항목 · ${row.score ?? '미산출'}${row.score === null ? '' : '/100'}${row.gaps || row.score === null ? '\n  후속조치: ' + (row.score === null ? '미평가 또는 근거가 빠진 항목부터 확인하세요. ' : '') + row.action : ''}`),
    ...(evidenceLines.length ? ['', '문항별 확인 근거', ...evidenceLines] : []),
    '설계 근거: 교재 제5장의 여섯 요소 및 제14장의 평가 원리. 18문항·점수 산식·개선 단계는 안전나침반의 자체 운영 기준입니다.',
    '학습 및 내부 검토용 자체 점검입니다. 공식 안전관리등급이나 현장 안전 판정을 대신하지 않습니다.',
  ].join('\n');
}
