import { assess, assessmentDomains, decodeAssessment, domains, evidenceText } from './assessment.mjs';

export const improvementKey = 'improvement:safety-v1';
export const actionHorizons = [
  {id:'short', label:'단기', guide:'즉시~30일 · 연락망이나 체크리스트 보완'},
  {id:'medium', label:'중기', guide:'31~90일 · 훈련 재설계나 부서 간 조율'},
  {id:'long', label:'장기', guide:'91일 이상 · 예산 승인이나 설비 개선'},
];
export const actionStatuses = [
  {id:'planned', label:'계획 중'}, {id:'active', label:'진행 중'}, {id:'done', label:'조치 완료'},
];

export function normalizeChecklistItem(item = {}) {
  const evidence = typeof item.evidence === 'string' ? item.evidence.slice(0,500) : '';
  const requested = item.status ?? (item.done === true ? 'done' : 'planned');
  const status = requested === 'done' && !evidence.trim() ? 'active' :
    actionStatuses.some(option => option.id === requested) ? requested : 'planned';
  const due = typeof item.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.due) ? item.due : '';
  return {
    evidence, status, done:status === 'done', due,
    horizon:actionHorizons.some(option => option.id === item.horizon) ? item.horizon : '',
    milestone:typeof item.milestone === 'string' ? item.milestone.slice(0,300) : '',
    effect:typeof item.effect === 'string' ? item.effect.slice(0,500) : '',
  };
}

export const lessons = {
  lead: '목표에 담당자·기한·자원이 연결돼야 현장에서 실행할 수 있습니다.',
  people: '제안에 답을 돌려주면 직원이 다음 문제도 제기할 수 있습니다.',
  identify: '업무가 바뀌면 이전 평가와 실제 작업이 달라졌는지 확인합니다.',
  control: '조치 기록을 살핀 뒤, 현장에서도 대책이 작동하는지 확인합니다.',
  training: '수행이 미흡하면 교육 부족과 작업환경의 문제를 구분합니다.',
  review: '조치 완료 여부와 조치가 효과를 냈는지 각각 확인합니다.',
};

export function emptyImprovement() {
  return {version:1, baseline:null, recent:null, target:null, checklist:{}};
}

function snapshot(value) {
  const record = decodeAssessment(JSON.stringify(value));
  return record.scope.trim() && assess(record).total !== null ? record : null;
}

export function decodeImprovement(raw) {
  const state = emptyImprovement();
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1) return state;
    state.baseline = snapshot(data.baseline);
    if (!state.baseline) return state;
    state.recent = snapshot(data.recent);
    if (state.recent?.scope.trim() !== state.baseline.scope.trim() || state.recent?.template !== state.baseline.template) state.recent = null;
    const base = assess(state.baseline).total;
    state.target = Number.isInteger(data.target) && data.target >= base && data.target <= 100 ? data.target : Math.min(100, base + 10);
    for (const {id} of domains) {
      const item = data.checklist?.[id];
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      state.checklist[id] = normalizeChecklistItem(item);
    }
  } catch {}
  return state;
}

export function captureDiagnosis(state, current) {
  const diagnosis = snapshot(current);
  if (!diagnosis) throw new Error('진단에서 점검 범위를 적고 18개 항목의 평가를 마치세요.');
  if (state.baseline && state.baseline.scope.trim() !== diagnosis.scope.trim()) {
    throw new Error('기준 진단과 같은 점검 범위의 결과를 등록하세요.');
  }
  if (state.baseline && state.baseline.template !== diagnosis.template) {
    throw new Error('기준 진단과 같은 문항 양식으로 평가한 결과를 등록하세요.');
  }
  if (!state.baseline) {
    return {...state, baseline:diagnosis, target:Math.min(100, assess(diagnosis).total + 10)};
  }
  return {...state, recent:diagnosis};
}

export function summarizeImprovement(state) {
  const baseline = state.baseline ? assess(state.baseline) : null;
  const recent = state.recent ? assess(state.recent) : null;
  const rows = baseline
    ? baseline.rows.map(row => ({
      ...row,
      recentScore:recent?.rows.find(item => item.id === row.id)?.score ?? null,
      focus:row.items.filter((_,i) => state.baseline.answers[`${row.id}-${i}`] !== '2').map(({question}) => question),
    })).sort((a,b) => a.score - b.score)
    : [];
  return {
    baseline:baseline?.total ?? null,
    recent:recent?.total ?? null,
    change:recent ? recent.total - baseline.total : null,
    achieved:recent ? recent.total >= state.target : null,
    rows,
    done:rows.filter(row => state.checklist[row.id]?.done).length,
  };
}

const comparisonAnswers = { '0':'아니요', '1':'일부만', '2':'예' };

export function compareDiagnosisItems(baseline, recent) {
  if (!baseline || !recent || baseline.scope.trim() !== recent.scope.trim() || baseline.template !== recent.template) return [];
  return assessmentDomains(baseline).flatMap(domain => domain.items.map((item, index) => {
    const id = `${domain.id}-${index}`;
    const before = baseline.answers[id];
    const after = recent.answers[id];
    const beforeEvidence = evidenceText(baseline, id, item);
    const afterEvidence = evidenceText(recent, id, item);
    return {
      id, question:item.question, area:domain.name, before:comparisonAnswers[before], after:comparisonAnswers[after],
      beforeEvidence, afterEvidence, change:Number(after) - Number(before), evidenceChanged:beforeEvidence !== afterEvidence,
      needsWork:after !== '2' || !afterEvidence,
    };
  }));
}
