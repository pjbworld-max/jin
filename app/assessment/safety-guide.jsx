const trackStart = 29;
const trackWidth = 198;

export default function SafetyGuide({ stage, questionIndex, responses, complete }) {
  const count = responses.length;
  const cellWidth = trackWidth / count;
  const firstUnanswered = responses.indexOf(false);
  const active = stage === 'questions' ? questionIndex :
    stage === 'result' ? (complete || firstUnanswered < 0 ? count - 1 : firstUnanswered) : -1;
  const celebrating = stage === 'result' && complete;
  const position = trackStart + (Math.max(active, 0) + .5) * cellWidth;
  const caption = stage === 'scope' ? `${count}문항 · 출발 준비` :
    celebrating ? `${count}/${count}문항 평가 완료` :
    stage === 'result' ? '중간 결과 확인' : `${active + 1} / ${count}번 문항`;

  return <svg className="safety-guide" data-stage={stage} viewBox="0 0 256 156"
    aria-hidden="true" focusable="false">
    <rect x="4" y="6" width="248" height="144" rx="18" fill="#d6fff2" fillOpacity=".07" stroke="#bcf6eb" strokeOpacity=".22" />
    {responses.map((answered, index) => <rect className="safety-guide-cell" key={index}
      x={trackStart + index * cellWidth + 1} y="115" width={cellWidth - 2} height="13" rx="2"
      data-current={index === active || undefined} data-answered={answered || undefined} />)}
    <text x="128" y="142" textAnchor="middle" fill="#e0f8f5" fontSize="11" fontWeight="700">{caption}</text>
    <g className="safety-guide-worker" style={{transform:`translateX(${position}px)`}}
      data-celebrating={celebrating || undefined}>
      <g key={active} className="safety-guide-stride">
      <ellipse cy="109" rx="22" ry="4" fill="#07263f" opacity=".38" />
      <g className="safety-guide-legs" strokeLinecap="round" fill="none">
        <path className="safety-guide-leg rear" d="M-5 84l-3 12-5 9h-5" stroke="#66b5b3" strokeWidth="7" />
        <path className="safety-guide-leg front" d="M5 84l4 12 5 9h6" stroke="#e3f4ee" strokeWidth="7" />
      </g>
      <g className="safety-guide-body">
        <path d="M-12 61q12-8 24 0l4 23q0 5-6 5h-20q-6 0-6-5z" fill="#f1a65b" stroke="#173b49" strokeWidth="2" />
        <path d="M-14 71h28m-29 9h30" stroke="#fff1be" strokeWidth="3" />
        <path d="M0 60v27" stroke="#99502b" strokeWidth="1.5" />
        <path d="M-11 65l-7 9 2 6" stroke="#a6d6d0" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d={celebrating ? 'M11 68l7-6 3-12' : 'M11 65l8 9 3-5'}
          stroke="#c8eee1" strokeWidth="5" strokeLinecap="round" fill="none" />
        <g transform={celebrating ? 'translate(23 47) rotate(9)' : 'translate(24 70) rotate(16)'}>
          <rect x="-6" y="-9" width="12" height="17" rx="2" fill="#e2fff1" stroke="#173b49" strokeWidth="1.6" />
          <path d="M-3-9h6m-6 8 2 2 4-4" stroke="#176e66" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <path d="M-13 42h28v6q0 13-13 13-14 0-15-12z" fill="#f8d6b1" stroke="#173b49" strokeWidth="2" />
        <path d="M-15 41v-2a15 15 0 0 1 30 0v2h5q3 0 3 2t-3 3h-36q-4 0-4-3t5-2" fill="#ffda73" stroke="#173b49" strokeWidth="2" />
        <path d="M-2 26v9" stroke="#ffefb2" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="-3" cy="50" r="1.35" fill="#153b49" />
        <circle cx="8" cy="50" r="1.35" fill="#153b49" />
        <path d="M1 55q2 2 5 0" fill="none" stroke="#825349" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      {celebrating && <path className="safety-guide-spark" d="M32 34v9m-4.5-4.5h9M14 26v6m-3-3h6"
        fill="none" stroke="#ffdb73" strokeWidth="2" strokeLinecap="round" />}
      </g>
    </g>
  </svg>;
}
