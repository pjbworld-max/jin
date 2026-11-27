export const assessmentKey = 'assessment:system-v1';

export const domains = [
  {id:'lead', name:'경영진 리더십', follow:[4,7], action:'안전목표별 결정권자, 필요한 자원과 검토일을 지정하세요.', items:[
    '안전 목표에 담당자와 기한이 정해져 있습니까?',
    '안전 문제를 해결하는 데 필요한 시간이나 예산을 결정한 기록이 있습니까?',
    '경영진이 미완료 조치와 주요 변경사항을 검토한 기록이 있습니까?',
  ]},
  {id:'people', name:'직원 참여', follow:[3,8], action:'최근 직원 제안 한 건을 골라 접수·회신·조치가 이어졌는지 확인하세요.', items:[
    '직원이 이용할 수 있는 위험 제보나 안전 제안 경로가 있습니까?',
    '작업자가 위험 확인과 개선책 논의에 참여한 사례가 있습니까?',
    '제안한 직원이 처리 결과와 이유를 확인할 수 있습니까?',
  ]},
  {id:'identify', name:'위험요인 파악과 평가', follow:[9,12], action:'최근 변경된 업무 한 건의 작업 단계와 위험평가 기록을 대조하세요.', items:[
    '현재 작업의 위험요인과 영향을 받는 사람이 기록되어 있습니까?',
    '업무나 작업 조건이 바뀔 때 기존 평가를 다시 검토합니까?',
    '현장 관찰과 작업자 의견이 평가에 반영된 사례가 있습니까?',
  ]},
  {id:'control', name:'예방과 통제', follow:[10,12], action:'최근 정한 대책 한 건의 담당자·기한과 현장 적용 증거를 확인하세요.', items:[
    '개선대책마다 적용 책임자와 기한이 정해져 있습니까?',
    '정해진 대책이 실제 업무에서 적용되는지 확인합니까?',
    '대책 적용 뒤에도 남은 위험과 예외 상황을 다시 검토합니까?',
  ]},
  {id:'training', name:'교육과 훈련', follow:[12,13], action:'한 직무의 기대 행동과 실제 수행을 비교해 교육 또는 업무 개선 필요를 판단하세요.', items:[
    '직무별로 필요한 안전 행동과 현재 수행 수준을 비교합니까?',
    '작업 조건과 경험 수준에 맞춘 교육이나 실습을 제공합니까?',
    '교육 이후 필요한 행동을 실제로 수행하는지 확인합니까?',
  ]},
  {id:'review', name:'효과성 평가와 개선', follow:[6,14], action:'종결된 과제 한 건의 조치 기록과 재발 또는 효과 확인 기록을 대조하세요.', items:[
    '평가 시 문서 기록과 실제 현장 관찰을 대조합니까?',
    '평가에서 발견한 문제의 담당자, 기한과 후속조치를 기록합니까?',
    '조치가 끝난 뒤 효과를 확인하고 결과를 다음 평가에 반영합니까?',
  ]},
];

export const options = [
  ['', '선택하세요'], ['unknown', '확인할 자료 없음'], ['0', '미실행'],
  ['1', '일부 실행 또는 근거 불충분'], ['2', '실행 및 근거 확인'],
];

export function blankAssessment() {
  return {version:1, scope:'', date:'', answers:{}, evidence:{}};
}

export function decodeAssessment(raw) {
  const clean = blankAssessment();
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1) return clean;
    for (const field of ['scope', 'date']) {
      if (typeof data[field] === 'string') clean[field] = data[field].slice(0, 100);
    }
    for (const domain of domains) {
      for (let i=0; i<domain.items.length; i++) {
        const id = `${domain.id}-${i}`;
        if (options.slice(1).some(([value]) => value === data.answers?.[id])) clean.answers[id] = data.answers[id];
        if (typeof data.evidence?.[id] === 'string') clean.evidence[id] = data.evidence[id].slice(0, 300);
      }
    }
  } catch {}
  return clean;
}

export function assess(record) {
  const rows = domains.map(domain => {
    const ratings = domain.items.map((_, i) => {
      const id = `${domain.id}-${i}`;
      const choice = record.answers[id];
      const evidence = Boolean(record.evidence[id]?.trim());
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
    return {...domain, score, assessed:assessed.length, points,
      answered:ratings.filter(item => item.answered).length,
      missingEvidence:ratings.filter(item => item.missingEvidence).length,
      gaps:assessed.filter(item => item.score < 2).length,
      status:!complete ? '확인 필요' : score === 100 ? '근거 확인' : score >= 67 ? '보완 권장' : '우선 검토'};
  });
  const size = rows.reduce((sum, row) => sum + row.items.length, 0);
  const assessed = rows.reduce((sum,row) => sum + row.assessed, 0);
  const total = assessed === size ? Math.round(rows.reduce((sum,row) => sum + row.points, 0) / (size * 2) * 100) : null;
  return {rows, size, assessed, total};
}

export function reportText(record, result) {
  return [
    '안전관리시스템 자가점검',
    `점검 범위: ${record.scope || '미입력'}`,
    `기준일: ${record.date || '미입력'}`,
    `평가된 항목: ${result.assessed}/${result.size}`,
    `종합 점수: ${result.total === null ? '전체 평가 후 산출' : result.total + '/100'}`,
    ...result.rows.map(row => `- ${row.name}: ${row.status} · ${row.assessed}/${row.items.length}항목 · ${row.score ?? '미산출'}${row.score === null ? '' : '/100'}${row.gaps || row.score === null ? '\n  후속조치: ' + (row.score === null ? '미평가 또는 근거가 빠진 항목부터 확인하세요. ' : '') + row.action : ''}`),
    '학습 및 내부 검토용 자체 점검입니다. 공식 안전관리등급이나 현장 안전 판정을 대신하지 않습니다.',
  ].join('\n');
}
