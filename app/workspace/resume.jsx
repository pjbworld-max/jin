'use client';

import Link from 'next/link';
import Image from 'next/image';
import {useEffect, useState} from 'react';
import universityMark from '../assets/donga-university.png';
import programMark from '../assets/donga-dadem.png';
import {assess, assessmentKey, decodeAssessment} from '../../lib/assessment.mjs';
import {caseProgress, listCases} from '../../lib/cases.mjs';
import {decodeImprovement, emptyImprovement, improvementKey, summarizeImprovement} from '../../lib/improvement.mjs';
import {readRecords} from '../../lib/records.mjs';
import {ScoreLevelBadge, ScoreLevelScale} from '../assessment/score-level';

export default function Resume() {
  const [latest, setLatest] = useState(null);
  const [diagnosis, setDiagnosis] = useState(null);
  const [plan, setPlan] = useState(emptyImprovement);
  useEffect(() => {
    const {entries} = readRecords();
    setLatest(listCases(entries)[0] ?? null);
    setDiagnosis(assess(decodeAssessment(entries[assessmentKey])));
    setPlan(decodeImprovement(entries[improvementKey]));
  }, []);
  const progress = summarizeImprovement(plan);
  const evaluated = diagnosis?.assessed ?? 0;
  const started = diagnosis?.rows.some(row => row.answered);
  const assessmentHref = started ? '/assessment/#resume' : '/assessment/';
  const steps = [
    { title:'자가진단', description:'점검 범위를 고르고 문항에 답하세요.', href:assessmentHref },
    { title:'개선할 일 정하기', description:'결과에서 필요한 조치를 골라 저장하세요.', href:started ? '/assessment/#assessment-results' : assessmentHref },
    { title:'조치 실행·효과 확인', description:'실행한 조치와 현장에서 달라진 점을 남기세요.', href:latest ? `/workspace/?case=${latest.id}` : '/workspace/' },
    { title:'재진단·점수 비교', description:progress.recent !== null
      ? `첫 진단 ${progress.baseline}점 → 재진단 ${progress.recent}점`
      : '같은 범위로 다시 점검하고 점수 변화를 확인하세요.', href:'/improvement/#diagnosis-comparison' },
  ];
  return <>
    <header className="compass-hero">
      <div className="compass-intro">
        <p className="compass-kicker">공공기관·사업체 근로자를 위한 자가점검</p>
        <h1 className="compass-brand-title">
          <Image src="/brand/safety-compass.svg" alt="" width={84} height={84} unoptimized />
          <span>안전나침반</span>
        </h1>
        <p className="compass-tagline">우리 일터의 안전, 어디부터 바꿀까요?</p>
        <p className="compass-description">
          <span>점검 범위를 고르고 한 문항씩 답하세요.</span>
          <span>결과에서 현장 개선에 필요한 조치를 확인하세요.</span>
        </p>
      </div>
      <div className="compass-score-panel">
        <div className="compass-score">
          <div className="compass-visual">
            <div className="compass-orbit" aria-hidden="true"><i/><i/><i/></div>
            <strong aria-label={diagnosis?.total == null ? '종합 점수 산출 전' : `${diagnosis.total}점, 100점 만점`}>
              {diagnosis?.total ?? '—'}<small> / 100</small>
            </strong>
          </div>
          <div className="compass-score-caption">
            <span>현재 자가진단</span>
            <small>{evaluated}/{diagnosis?.size ?? 18}항목 평가</small>
            <ScoreLevelBadge score={diagnosis?.total} />
          </div>
        </div>
        <ScoreLevelScale score={diagnosis?.total} />
      </div>
      <div className="compass-start">
        <div className="actions"><Link className="compass-primary" href={assessmentHref}>
          {diagnosis?.total !== null && diagnosis?.total !== undefined ? '안전진단 검토하기' : started ? '안전진단 이어하기' : '내 일터 진단하기'}
        </Link>
        <Link className="compass-secondary" href="/assessment/#restart">다시 진단하기</Link>
        {latest && <Link className="compass-secondary" href={`/workspace/?case=${latest.id}`}>최근 개선과제 열기</Link>}</div>
        <div className="compass-marks">
          <Image src={universityMark} alt="" sizes="(max-width: 700px) 30px, 38px" />
          <Image src={programMark} alt="" sizes="(max-width: 700px) 30px, 38px" />
          <div className="compass-affiliation">
            <span>동아대학교 대학원</span>
            <strong>재난관리학과</strong>
          </div>
        </div>
      </div>
    </header>
    <section className="compass-path" aria-labelledby="compass-path-title">
      <h2 id="compass-path-title">진단부터 재점검까지</h2>
      <ol>
        {steps.map(({title, description, href}, index) => <li key={title}>
          <Link href={href} className="compass-path-link">
            <span className="path-step" aria-hidden="true">{index + 1}</span>
            <span className="compass-path-copy"><strong>{title}</strong><span>{description}</span></span>
          </Link>
        </li>)}
      </ol>
      <p className="compass-path-repeat"><span aria-hidden="true">↻</span> 재진단에서 남은 항목은 다음 개선 계획에 반영하세요.</p>
    </section>
    {latest && <p className="compass-latest">최근 개선과제 <strong>{latest.scope}</strong> · {caseProgress(latest).status}</p>}
  </>;
}
