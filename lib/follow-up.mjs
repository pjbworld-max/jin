import { domains, evidenceText, options } from './assessment.mjs';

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

export function followUps(record) {
  return domains.flatMap(domain => domain.items.flatMap((item, index) => {
    const id = `${domain.id}-${index}`;
    const answer = record.answers[id];
    const evidence = evidenceText(record, id, item);
    const needsEvidence = answer === 'unknown' || (answer === '2' && !evidence);
    if (!needsEvidence && !['0','1'].includes(answer)) return [];
    return [{
      id, area:domain.name, source:domain.id, question:item.question, evidence,
      rating:options.find(([value]) => value === answer)[1],
      kind:needsEvidence ? 'evidence' : 'action',
      priority:needsEvidence ? 2 : Number(answer),
      action:needsEvidence ? item.check : actions[domain.id][index],
      sources:Object.values(item.sources),
      study:study[domain.id],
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
