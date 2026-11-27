'use client';

import Link from 'next/link';
import {useEffect, useState} from 'react';
import {assessmentKey, decodeAssessment} from '../../lib/assessment.mjs';
import {caseProgress, listCases} from '../../lib/cases.mjs';
import {readRecords} from '../../lib/records.mjs';

export default function Resume() {
  const [latest, setLatest] = useState(null);
  const [hasAssessment, setHasAssessment] = useState(false);
  useEffect(() => {
    const {entries} = readRecords();
    setLatest(listCases(entries)[0] ?? null);
    setHasAssessment(Object.keys(decodeAssessment(entries[assessmentKey]).answers).length > 0);
  }, []);
  return <div className="actions">
    <Link className="cta" href="/assessment/">{hasAssessment ? '안전진단 이어하기' : '안전진단 시작'}</Link>
    <Link className="cta" href={latest ? `/workspace/?case=${latest.id}` : '/workspace/'}>{latest ? '최근 개선과제 이어하기' : '개선과제 시작'}</Link>
    {latest && <p>{latest.scope} · {caseProgress(latest).status}</p>}
  </div>;
}
