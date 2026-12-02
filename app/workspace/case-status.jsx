import { caseProgress } from '../../lib/cases.mjs';

export function taskStage(record) {
  const progress = caseProgress(record);
  if (progress.complete && record.values.outcome === 'effective') return 'done';
  if (progress.complete || (record.focus ? record.actionDone && record.values.action?.trim() : progress.planned)) return 'verify';
  return 'work';
}

export default function CaseStatus({ record }) {
  return <span className="task-status" data-stage={taskStage(record)}>{caseProgress(record).status}</span>;
}
