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
          <span>결과에서 현장 개선 조치 한 가지를 제안합니다.</span>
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
        <div className="actions"><Link className="compass-primary" href={started ? '/assessment/#resume' : '/assessment/'}>
          {diagnosis?.total !== null && diagnosis?.total !== undefined ? '안전진단 검토하기' : started ? '안전진단 이어하기' : '내 일터 진단하기'}
        </Link>
        <Link className="compass-secondary" href="/assessment/#restart">다시 진단하기</Link>
        {latest && <Link className="compass-secondary" href={`/workspace/?case=${latest.id}`}>최근 개선과제 열기</Link>}</div>
        <div className="compass-marks">
          <div className="compass-mark">
            <Image src={universityMark} alt="" sizes="(max-width: 700px) 48px, 62px" />
            <span>동아대학교</span>
          </div>
          <div className="compass-mark">
            <Image src={programMark} alt="" sizes="(max-width: 700px) 48px, 62px" />
            <span>재난·응급관리 <small>DADEM</small></span>
          </div>
        </div>
      </div>
    </header>
    <section className="compass-path" aria-label="진단부터 개선까지">
      <article><span className="path-step">1</span><h2>점검하고 답하기</h2><p>업무에 맞는 문항을 한 번에 하나씩 봅니다.</p></article>
      <article><span className="path-step">2</span><h2>할 일 하나 고르기</h2><p>답변에 따라 제안된 조치나 확인할 자료를 저장합니다.</p></article>
      <article><span className="path-step">3</span><h2>달라진 점 확인</h2><p>{progress.recent !== null ? `기준 ${progress.baseline}점 → 재진단 ${progress.recent}점` : '조치를 실행한 뒤 현장에서 무엇이 달라졌는지 남깁니다.'}</p></article>
    </section>
    {latest && <p className="compass-latest">최근 개선과제 <strong>{latest.scope}</strong> · {caseProgress(latest).status}</p>}
  </>;
}
