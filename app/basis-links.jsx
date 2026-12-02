import Link from 'next/link';
import { basisReferences, questionBasis } from '../content/assessment-basis.mjs';

export function NoteReference({ reference }) {
  const [chapter, anchor, label] = basisReferences[reference];
  return <Link href={`/chapters/${chapter}/#${anchor}`}>{chapter}장 · {label}</Link>;
}

export function BasisLink({ section, children }) {
  return <Link href={`/assessment/basis/${section ? '#' + section : ''}`}>{children}</Link>;
}

export function QuestionBasis({ template, id, action = false }) {
  const basis = questionBasis(template, id);
  if (!basis) return null;
  return <details className="diagnosis-extra question-basis">
    <summary>{action ? '이 과제의 교재·서브노트 근거' : '왜 이 문항을 묻나요?'}</summary>
    <p>{basis.reason}</p>
    <p><NoteReference reference={basis.reference} /></p>
    {action && <p><NoteReference reference="action" /> · <BasisLink section="actions">과제 제안 방식</BasisLink></p>}
  </details>;
}
