import Link from 'next/link';
import { Notes } from '../../notebook';

const steps = [
  ['12', '직무재해분석(JHA)', '작업군을 하나 정합니다. 작업 단계, 위험요인, 통제대책을 기준으로 기대 행동을 적습니다.'],
  ['13', '안전교육 요구 파악', '기대 행동과 실제 수행의 차이를 확인합니다. 지식, 실습, 업무 여건 가운데 어떤 원인을 면담에서 확인할지 정합니다.'],
  ['14', '안전관리시스템 평가', '문서, 면담, 관찰을 대조해 개선 뒤 효과를 확인할 기준을 정합니다.'],
];

export default function QDesign() {
  return <main className="shell"><header className="hero"><p>연구 설계 예시</p>
    <h1>직무재해분석(JHA)을 활용한 안전교육 연구</h1>
    <p>같은 수행 격차를 보고도 어떤 조치를 우선해야 한다고 보는지 Q방법론으로 탐색하는 예시입니다.</p></header>
    <p><Link href="/research/">← 안전 연구 자료실로 돌아가기</Link></p>
    <section className="paper"><h2>교재와 연구의 연결</h2><ol>{steps.map(([n,title,description]) =>
      <li key={n}><Link href={`/chapters/${n}/`}>{n}장 {title}</Link><p>{description}</p></li>)}</ol></section>
    <section className="paper"><h2>연구 질문과 면담</h2>
      <Notes id="research:q-jha:scope" label="대상 작업과 참여자 범위" />
      <Notes id="research:q-jha:question" label="핵심 연구질문" defaultValue="현장 구성원이 JHA 기반 안전교육의 요구를 판단하는 관점은 어떤 유형으로 나타나는가?" />
      <Notes id="research:q-jha:interviews" label="사전 면담 질문과 질문의 근거" />
    </section>
    <section className="paper"><h2>Q진술문 후보</h2>
      <p>진술문마다 출처를 남기고, 서로 우선순위가 다른 관점도 포함해 보세요. 가상 사례와 연구 설계 메모를 입력할 수 있습니다.</p>
      <Notes id="research:q-jha:statements" label="진술문 후보와 출처" defaultValue="작업자가 절차를 설명할 수 있다면 재교육 전에 작업 여건을 확인해야 한다." />
    </section></main>;
}
