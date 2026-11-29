import { assessmentDomains, evidenceText, options } from './assessment.mjs';
import { getFollowUpExamples } from './follow-up-examples.mjs';

// Each row follows the order of the three questions in its assessment area.
const actions = {
  lead:['안전목표 하나를 골라 담당 역할과 완료 기한을 확정하세요.','미해결 안전문제 한 건의 필요 시간이나 예산을 정하고, 배정 결정을 기록하세요.','다음 경영회의에 지연된 조치 한 건을 올리고, 변경 결정과 후속 기한을 남기세요.'],
  people:['현장 직원과 제보 경로를 시험하고, 발견한 접근 문제를 제보 안내에 반영하세요.','다음 현장 점검에서 작업자 한 명과 위험을 확인하고 개선책을 함께 기록하세요.','최근 제안 한 건의 처리 결과와 이유를 제안자에게 회신하고 이력을 남기세요.'],
  identify:['현재 작업 한 건의 위험요인과 노출 대상을 평가표에 추가하세요.','최근 바뀐 작업 조건 한 건을 기존 평가에 반영하고 변경된 판단을 기록하세요.','현장 관찰과 작업자 의견을 각각 확인하고 평가표의 수정 사항을 남기세요.'],
  control:['열려 있는 대책 한 건에 책임자와 적용 기한을 정해 조치대장에 등록하세요.','조치 완료로 표시된 대책 한 건을 실제 작업에서 확인하고 적용을 막는 조건을 기록하세요.','대책 적용 후 예외 작업 한 가지를 검토하고 남은 위험과 후속 조치를 기록하세요.'],
  training:['직무 한 가지를 골라 기대 행동 하나와 실제 수행을 같은 기준으로 비교하세요.','신규자 또는 숙련자 한 그룹을 골라 작업 조건을 반영한 실습을 계획에 넣으세요.','교육에서 목표로 삼은 행동 하나를 작업이나 모의 상황에서 관찰하고 결과를 기록하세요.'],
  review:['점검 기록 한 건을 현장 상태와 대조하고 일치 여부와 차이를 남기세요.','최근 지적사항의 담당자와 기한을 확인하고, 빠진 항목을 조치대장에 보완하세요.','완료한 조치 한 건의 효과를 재확인하고 결과를 다음 평가계획에 반영하세요.'],
};

const study = {
  lead:['목표는 담당 역할·기한·자원과 연결될 때 실행됩니다.','안전목표가 회의에서 승인됐는데 작업 시간이 배정되지 않았다면 무엇부터 확인할까요?','목표관리표에 있는 일정과 실제 배정 내역을 비교합니다.',4,'summary'],
  people:['직원 참여는 제안·검토·회신이 연결될 때 지속됩니다.','제보 창구가 있는데도 직원이 쓰지 않는다면 무엇을 물어볼까요?','접수 단계의 접근성과 제안자에게 전달된 회신을 확인합니다.',8,'observation'],
  identify:['작업을 단계별로 나누면 위험요인과 노출 대상을 구체화할 수 있습니다.','동선이 바뀌었는데 평가표가 그대로라면 어떤 노출이 빠져 있을까요?','실제 동선과 기존 평가표를 나란히 봅니다.',12,'summary'],
  control:['대책의 적용 여부와 적용 이후 남은 위험을 확인합니다.','설치가 끝난 대책이 작업 중 우회된다면 어떤 조건을 확인할까요?','정상 작업과 예외 작업에서 대책이 어떻게 쓰이는지 관찰합니다.',10,'observation'],
  training:['교육 참여 여부와 교육 뒤 실제 수행을 각각 확인합니다.','교육은 마쳤지만 기대 행동이 나오지 않는다면 무엇을 먼저 대조할까요?','기대 행동표와 실제 작업 또는 모의 수행 기록을 비교합니다.',13,'summary'],
  review:['조치 완료 기록과 효과를 보여주는 관찰 결과를 대조합니다.','점검표에 완료로 표시됐는데 같은 문제가 반복되면 무엇을 바꿀까요?','조치대장, 현장 관찰, 다음 평가 계획을 함께 봅니다.',14,'observation'],
};

const drillStudy = [
  ['훈련의 목적을 관찰할 행동과 역할로 바꾸면 결과를 평가할 수 있습니다.','상황보고 담당자가 빠졌다면 누가 역할을 이어받을까요?','훈련계획서의 역할 분담과 실제 참가 명단을 대조합니다.',4,'summary'],
  ['정보 흐름은 발신 여부와 수신 확인을 함께 살필 때 파악할 수 있습니다.','상황을 전파했는데 한 부서가 응답하지 않았다면 어디서 흐름이 끊겼을까요?','발신 기록과 부서별 응답 기록을 맞춰 봅니다.',3,'summary'],
  ['훈련 시나리오에는 해당 시설과 시간대에서 발생할 수 있는 조건을 반영합니다.','야간에 인력이 줄어들면 어떤 역할이 비게 될까요?','교대조 명단과 역할표를 대조합니다.',9,'observation'],
  ['예정된 절차가 훈련에서 작동하는지 관찰합니다.','집결은 끝났지만 인원 기록이 맞지 않는다면 어느 단계에서 확인할까요?','대피 안내, 집결, 인원 확인 기록을 순서대로 비교합니다.',10,'observation'],
  ['훈련에 참가하는 것과 기대 행동을 수행하는 것은 각각 확인합니다.','참가자가 연락처는 알아도 상황을 설명하지 못한다면 무엇을 연습할까요?','역할별 기대 행동과 수행 관찰표를 비교합니다.',13,'summary'],
  ['훈련 직후 정한 개선조치는 이후 점검에서 작동 여부를 확인합니다.','지난 훈련에서 바꾼 연락 절차가 이번 훈련에서 사용됐나요?','이전 개선조치 기록과 이번 훈련 결과를 비교합니다.',14,'observation'],
];

// These questions cover controls to verify first in each form.
const priorityQuestions = {
  facility: ['control-0', 'control-2'],
  maintenance: ['control-0', 'control-1', 'control-2'],
  site: ['people-1', 'control-1', 'control-2'],
  contractor: ['control-0', 'control-1'],
  drill: ['people-2', 'control-0', 'training-0'],
  general: ['identify-0', 'control-1'],
};

export function followUpStudy(template, area) {
  const index = Object.keys(study).indexOf(area);
  return template === 'drill' ? drillStudy[index] : study[area];
}

const studyVisuals = {
  people: [3, 'study-figure-3-8', '정보가 모이는 허브 그림'],
  identify: [12, 'study-table-observation-1', '직무재해분석 단계별 적용 표'],
  control: [9, 'study-figure-9-2', '위험 매트릭스 그림'],
  training: [13, 'study-figure-13-2', '수행 격차 판단 그림'],
  review: [14, 'study-figure-14-3', '안전관리시스템 평가 절차 그림'],
};

export function followUpVisual(area) {
  return studyVisuals[area];
}

export function priorityChecks(record, result) {
  const priorities = priorityQuestions[record.template] ?? priorityQuestions.general;
  return result.rows.flatMap(row => row.items.flatMap((item, index) => {
    const id = `${row.id}-${index}`;
    if (!priorities.includes(id)) return [];
    const answer = record.answers[id];
    if (answer === '2' && evidenceText(record, id, item)) return [];
    const status = { '0':'아니요', '1':'일부만', '2':'근거 미입력', unknown:'모르겠어요' }[answer] ?? '미응답';
    return [{ id, question:item.question, status }];
  }));
}

export function followUps(record) {
  return assessmentDomains(record).flatMap(domain => domain.items.flatMap((item, index) => {
    const id = `${domain.id}-${index}`;
    const answer = record.answers[id];
    const evidence = evidenceText(record, id, item);
    const needsEvidence = answer === 'unknown' || (answer === '2' && !evidence);
    if (!needsEvidence && !['0','1'].includes(answer)) return [];
    const sources = Object.values(item.sources);
    const reason = {
      '0':'‘아니요’라고 답한 문항입니다. 어느 단계에서 실행이 빠졌는지 확인하고 한 건부터 보완하세요.',
      '1':'‘일부만’이라고 답한 문항입니다. 이미 실행한 부분과 빠진 부분을 구분해 보세요.',
      '2':'‘예’라고 답했지만 아직 근거가 기록되지 않았습니다. 실제 확인한 자료나 관찰 기록을 남겨 주세요.',
      unknown:'‘모르겠어요’라고 답한 문항입니다. 먼저 자료나 현장 관찰로 실행 여부를 확인하세요.',
    }[answer];
    const nextAction = item.action || actions[domain.id][index];
    const examples = getFollowUpExamples(record.template, domain.id, index);
    return [{
      id, area:domain.name, source:domain.id, question:item.question, evidence,
      rating:options.find(([value]) => value === answer)[1],
      kind:needsEvidence ? 'evidence' : 'action',
      priority:needsEvidence ? 2 : Number(answer),
      action:needsEvidence ? `‘${sources[0]}’에서 문항에 해당하는 내용을 확인하세요.` : nextAction,
      reason, sources, criteria:item.check,
      verification:needsEvidence
        ? '확인한 자료나 관찰 내용을 한 줄로 남기고, 문항에 다시 답할 수 있는지 판단하세요.'
        : examples.verifyAction || '조치 뒤 같은 문항을 다시 확인하세요. 빠졌던 부분이 실제로 바뀌었는지, 아직 남은 부분은 무엇인지 남기세요.',
      examples,
      evidenceExample:item.example,
      study:followUpStudy(record.template, domain.id),
    }];
  })).sort((a,b) => a.priority - b.priority);
}

export function fieldMeasure(values = {}) {
  const read = prefix => {
    const count = values[`${prefix}Count`];
    const total = values[`${prefix}Total`];
    if (!/^\d{1,5}$/.test(count ?? '') || !/^\d{1,5}$/.test(total ?? '') || Number(total) < 1 || Number(count) > Number(total)) return null;
    return `${Number(count)}/${Number(total)}건`;
  };
  const before = read('before');
  const after = read('after');
  return values.metric?.trim() ? {label:values.metric.trim(), before, after} : {label:'', before:null, after:null};
}
