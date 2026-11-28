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
  return <>
    <header className="compass-hero">
      <div className="compass-intro">
        <p className="compass-kicker">공공기관·사업체 근로자를 위한 자가점검</p>
        <h1>안전나침반</h1>
        <p className="compass-tagline">우리 일터의 안전, 어디부터 바꿀까요?</p>
        <p>현재 수준을 확인하고, 내가 할 수 있는 개선부터 시작하세요.</p>
        <div className="actions"><Link className="compass-primary" href="/assessment/">
          {diagnosis?.total !== null && diagnosis?.total !== undefined ? '안전진단 검토하기' : diagnosis?.rows.some(row => row.answered) ? '안전진단 이어하기' : '내 일터 진단하기'}
        </Link><Link className="compass-secondary" href="/improvement/">개선 체크리스트</Link></div>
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
      <div className="compass-visual">
        <div className="compass-orbit" aria-hidden="true"><i/><i/><i/></div>
        <div className="compass-score">
          <span>현재 자가진단</span><strong>{diagnosis?.total ?? '—'}<small> / 100</small></strong>
          <span>{evaluated}/18항목 평가</span>
        </div>
      </div>
    </header>
    <section className="compass-path" aria-label="진단부터 개선까지">
      <article><span className="path-step">1</span><h2>현재 수준 확인</h2><p>18개 항목에서 실행 여부와 확인 근거를 살핍니다.</p><Link href="/assessment/">진단 열기</Link></article>
      <article><span className="path-step">2</span><h2>개선하고 기록</h2><p>{plan.baseline ? `개선 항목 ${progress.done}/6개 확인` : '보완할 영역의 조언을 보고, 한 가지 조치부터 기록합니다.'}</p><Link href={latest ? `/workspace/?case=${latest.id}` : '/improvement/'}>{latest ? '최근 개선과제 이어하기' : '목표와 체크리스트'}</Link></article>
      <article><span className="path-step">3</span><h2>변화 확인</h2><p>{progress.recent !== null ? `기준 ${progress.baseline}점 → 재진단 ${progress.recent}점` : '같은 범위를 다시 진단해 기준 점수와 비교합니다.'}</p><Link href="/improvement/">점수 변화 보기</Link></article>
    </section>
    {latest && <p className="compass-latest">최근 개선과제 <strong>{latest.scope}</strong> · {caseProgress(latest).status}</p>}
  </>;
}
