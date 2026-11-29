import { assess, assessmentDomains, assessmentTemplates, domains, evidenceText, options } from './assessment.mjs';
import { fieldMeasure } from './follow-up.mjs';

export const casePrefix = 'case:';
export const caseKey = id => casePrefix + id;
const caseIdPattern = /^[0-9a-f]{32}$/;

export const caseSteps = [
  {id:'jha', chapter:12, anchor:'summary-topic-16', title:'작업과 기대 행동 정리', fields:[
    {id:'task', label:'대상 작업과 분석할 단계', hint:'예: 시설 정기점검에서 점검 결과를 제출하는 단계'},
    {id:'hazard', label:'확인한 위험요인과 현재 통제', hint:'예: 미확인 상태로 조치가 종결될 가능성. 현재는 점검표에 이상 유무를 기록함.'},
    {id:'expected', label:'기대하는 행동', hint:'예: 제출 전에 미확인 항목과 후속 담당자를 표시한다.'},
  ], guide:'직무재해분석(JHA)은 실제 작업을 단계별로 나눠 위험요인과 통제를 파악합니다. 기대 행동에는 누가, 어느 단계에서, 무엇을 확인하는지 쓰세요.'},
  {id:'gap', chapter:13, anchor:'summary-topic-5', title:'수행 격차와 개선과제 작성', fields:[
    {id:'observed', label:'관찰된 행동과 확인 근거', hint:'예: 가상 점검 기록 5건 중 2건에서 후속 담당자가 빠졌다.'},
    {id:'cause', label:'우선 확인할 원인', options:[
      ['knowledge','지식·기술'], ['practice','연습·피드백'], ['conditions','시간·양식·도구 등 업무 여건'], ['unclear','근거를 더 확인해야 함'],
    ]},
    {id:'causeEvidence', label:'그 원인을 확인할 자료', hint:'예: 담당자가 절차를 설명할 수 있는지 면담하고 점검표에 기록 칸이 있는지 대조한다.'},
    {id:'action', label:'개선과제', hint:'예: 점검표에 후속 담당자 칸을 추가하고 적용 방법을 시연한다.'},
    {id:'owner', label:'담당 역할', hint:'예: 시설점검 담당', short:true},
    {id:'due', label:'확인 예정일', type:'date'},
  ], guide:'13장은 기대 수행과 실제 수행을 대조한 뒤 원인을 찾는 순서를 설명합니다. 직원이 절차를 알고도 수행하기 어렵다면, 교육을 추가하기 전에 양식이나 작업 여건도 살펴보세요.'},
  {id:'verify', chapter:14, anchor:'observation-topic-1', title:'효과 확인 기준과 결과 기록', fields:[
    {id:'check', label:'효과 확인 기준과 방법', hint:'예: 다음 점검 기록 5건에서 미확인 항목과 후속 담당자가 모두 표시됐는지 확인한다.'},
    {id:'verificationEvidence', label:'후속 확인 결과와 증거', hint:'예: 점검 기록과 현장 관찰 결과를 대조해 달라진 점과 남은 문제를 적는다.'},
    {id:'outcome', label:'재검토 결과', options:[
      ['effective','효과 확인'], ['partial','일부 개선·추가 조치 필요'], ['ineffective','개선 확인 안 됨'],
    ]},
  ], guide:'문서, 면담, 관찰이 서로 다른 내용을 보여 줄 수 있습니다. 조치 완료 기록과 실제로 기대 행동이 달라졌는지 보여 주는 증거를 구별하세요.'},
];

const fieldMap = new Map(caseSteps.flatMap(step => step.fields.map(field => [field.id, field])));
const sources = domains.map(domain => domain.id);
const quickFields = ['executionNote','metric','beforeCount','beforeTotal','afterCount','afterTotal'];

export function verificationChoices(record) {
  if (!record.focus) return [];
  const index = Number(record.focus.split('-')[1]);
  const domain = assessmentDomains(record).find(area => area.id === record.source);
  return [
    ...Object.entries(domain?.items[index]?.sources ?? {}),
    ['followup-observation','현장이나 모의 상황에서 직접 재확인'],
    ['followup-record','다른 후속 점검 기록 확인'],
  ];
}

export function verificationSummary(record) {
  const checks = record.values.verificationChecks ?? [];
  return verificationChoices(record).filter(([id]) => checks.includes(id)).map(([,label]) => label);
}

export function hasVerification(record) {
  return Boolean(record.values.verificationEvidence?.trim() || verificationSummary(record).length);
}

export function diagnosisContext(record, source) {
  const row = assess(record).rows.find(item => item.id === source);
  if (!row) return null;
  return {date:record.date, items:row.items.map((item,i) => {
    const key = `${source}-${i}`;
    const rating = options.find(([choice]) => choice === record.answers[key])?.[1] || '미응답';
    return {question:item.question, rating, evidence:evidenceText(record, key, item)};
  })};
}

export function makeCase(id, source, now, scope = '', context = null, template = '') {
  if (!caseIdPattern.test(id)) throw new Error('사례 식별자를 만들 수 없습니다.');
  return {version:1, id, source:sources.includes(source) ? source : '', scope:scope.slice(0,100), updatedAt:now, context, template, values:{}};
}

export function makeFollowUpCase(id, now, assessment, followUp) {
  const record = makeCase(id, followUp.source, now, assessment.scope, diagnosisContext(assessment, followUp.source), assessment.template);
  return {...record, focus:followUp.id, kind:followUp.kind, values:{action:followUp.action, check:followUp.verification}};
}

export function decodeCase(raw, expectedId) {
  if (!caseIdPattern.test(expectedId)) return null;
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || data.id !== expectedId) return null;
    const updatedAt = typeof data.updatedAt === 'string' && Number.isFinite(Date.parse(data.updatedAt)) ? data.updatedAt : '';
    const template = assessmentTemplates.some(({id}) => id === data.template) ? data.template : '';
    const record = makeCase(expectedId, data.source, updatedAt, typeof data.scope === 'string' ? data.scope : '', null, template);
    const source = assessmentDomains(record).find(domain => domain.id === record.source);
    if (source && Array.isArray(data.context?.items)) {
      record.context = {
        date:typeof data.context.date === 'string' ? data.context.date.slice(0,100) : '',
        items:source.items.map(({question},i) => ({
          question,
          rating:options.slice(1).find(([,label]) => label === data.context.items[i]?.rating)?.[1] || '미응답',
          evidence:typeof data.context.items[i]?.evidence === 'string' ? data.context.items[i].evidence.slice(0,500) : '',
        })),
      };
    }
    if (source?.items.some((_, index) => data.focus === `${source.id}-${index}`)) {
      record.focus = data.focus;
      record.kind = data.kind === 'evidence' ? 'evidence' : 'action';
      record.actionDone = data.actionDone === true;
      if (Array.isArray(data.values?.verificationChecks)) {
        record.values.verificationChecks = verificationChoices(record).map(([id]) => id)
          .filter(id => data.values.verificationChecks.includes(id));
      }
      for (const key of quickFields) {
        const value = data.values?.[key];
        if (typeof value !== 'string') continue;
        if (key === 'executionNote') record.values[key] = value.slice(0, 1200);
        else if (key === 'metric') record.values[key] = value.slice(0, 100);
        else if (/^\d{1,5}$/.test(value)) record.values[key] = value;
      }
    }
    for (const [key, field] of fieldMap) {
      const value = data.values?.[key];
      if (typeof value !== 'string' || (field.options && !field.options.some(([id]) => id === value))) continue;
      if (field.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) continue;
      record.values[key] = value.slice(0, 1200);
    }
    return record;
  } catch {
    return null;
  }
}

export function listCases(entries) {
  return Object.entries(entries).filter(([key]) => key.startsWith(casePrefix))
    .map(([key, value]) => decodeCase(value, key.slice(casePrefix.length)))
    .filter(Boolean).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function caseNeedsFollowUp(record) {
  const {complete} = caseProgress(record);
  return !complete || record.values.outcome !== 'effective';
}

export function meetingCase(record) {
  const {values, context, focus} = record;
  const item = focus ? context?.items[Number(focus.split('-')[1])] : null;
  const basis = [item?.evidence || values.observed, ...verificationSummary(record), values.verificationEvidence].filter(Boolean);
  return {
    scope:record.scope || '범위 미입력',
    finding:item ? `${item.question} (${item.rating})` : values.observed || record.scope || '발견 사항 미입력',
    action:values.action || '조치 미입력', owner:values.owner || '미정', due:values.due || '미정',
    evidence:basis.join(' · ') || '기록 없음', check:values.check || '미입력', status:caseProgress(record).status,
  };
}

export function caseProgress(record) {
  if (record.focus) {
    const complete = Boolean(record.actionDone && record.values.action?.trim() &&
      hasVerification(record) && record.values.outcome);
    return {complete, status:complete
      ? {effective:record.kind === 'evidence' ? '근거 확인 완료' : '효과 확인 완료',partial:'추가 조치 필요',ineffective:'재검토 필요'}[record.values.outcome]
      : record.actionDone && record.values.action?.trim() ? '후속 확인 대기' : '조치 진행 중'};
  }
  const steps = caseSteps.map(step => ({
    id:step.id,
    answered:step.fields.filter(field => record.values[field.id]?.trim()).length,
    size:step.fields.length,
  }));
  const complete = steps.every(step => step.answered === step.size);
  const planned = steps.slice(0,2).every(step => step.answered === step.size)
    && Boolean(record.values.check?.trim());
  const status = complete
    ? {effective:'효과 확인 완료', partial:'추가 조치 필요', ineffective:'재검토 필요'}[record.values.outcome] || '효과 확인 대기'
    : planned ? '효과 확인 대기' : '검토 중';
  return {steps, complete, planned, status};
}

export function caseReport(record, sourceName) {
  if (record.focus) {
    const item = record.context?.items[Number(record.focus.split('-')[1])];
    const {before, after, label} = fieldMeasure(record.values);
    const checked = verificationSummary(record);
    return [
      '안전관리 개선과제 기록', `점검 범위: ${record.scope}`, `영역: ${sourceName || ''}`, `문항: ${item?.question || ''}`,
      `진단 응답: ${item?.rating || ''}`, `진단 근거: ${item?.evidence || '미입력'}`, `상태: ${caseProgress(record).status}`,
      `조치: ${record.values.action || '미입력'}`, `담당 역할: ${record.values.owner || '미입력'}`,
      ...(record.values.executionNote?.trim() ? [`실행 기록: ${record.values.executionNote.trim()}`] : []),
      ...(record.values.check ? [`확인 기준: ${record.values.check}`] : []),
      `확인 예정일: ${record.values.due || '미입력'}`,
      ...(checked.length ? [`체크한 후속 근거: ${checked.join(' · ')}`] : []),
      ...(record.values.verificationEvidence?.trim() ? [`후속 확인 기록: ${record.values.verificationEvidence.trim()}`] : []),
      ...(label && (before || after) ? [`${label}: ${before || '미입력'} → ${after || '미입력'}`] : []),
    ].join('\n');
  }
  return [
    '안전관리 개선과제 기록',
    `사례: ${record.scope || '제목 없음'}`,
    `시작 경로: ${sourceName || '새 사례'}`,
    `상태: ${caseProgress(record).status}`,
    ...(!record.context ? [] : [
      `진단 기준일: ${record.context.date || '미입력'}`,
      ...record.context.items.map(item => `- ${item.question} ${item.rating}${item.evidence ? ' · 근거: ' + item.evidence : ''}`),
    ]),
    ...caseSteps.flatMap(step => [
      '', `${step.chapter}장 · ${step.title}`,
      ...step.fields.map(field => {
        const value = record.values[field.id];
        const text = field.options ? field.options.find(([key]) => key === value)?.[1] : value;
        return `${field.label}: ${text?.trim() || '미입력'}`;
      }),
    ]),
  ].join('\n');
}
