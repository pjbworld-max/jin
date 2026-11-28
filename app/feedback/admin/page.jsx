import Link from 'next/link';
import { cookies } from 'next/headers';
import { feedbackConfig, feedbackCookie, hasFeedbackSession, listFeedback } from '../../../lib/feedback-server.mjs';
import { AdminSignIn } from '../forms';
import { signOutFeedback } from '../actions';

export const metadata = {title:'관리자 접수함 · 안전나침반', robots:{index:false, follow:false}};
export const dynamic = 'force-dynamic';

const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone:'Asia/Seoul', dateStyle:'medium', timeStyle:'short',
});

export default async function FeedbackAdmin({ searchParams }) {
  const config = feedbackConfig();
  const session = (await cookies()).get(feedbackCookie)?.value;
  const signedIn = config && hasFeedbackSession(config, session);
  const { page } = await searchParams;
  const pageNumber = typeof page === 'string' && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
  let inbox = null;
  if (signedIn) {
    try { inbox = await listFeedback(config, pageNumber); } catch { /* Render storage status without exposing details. */ }
  }
  return <main className="shell feedback-page">
    <header className="hero"><p>안전나침반</p><h1>관리자 접수함</h1></header>
    <section className="paper">
      {!config ? <p role="status">관리자 접수함 준비 중입니다.</p> : !signedIn ? <AdminSignIn /> : <>
        <form action={signOutFeedback}><button>로그아웃</button></form>
        <h2>접수된 의견</h2>
        {!inbox ? <p role="status">지금은 접수 내용을 불러올 수 없습니다.</p> :
          inbox.entries.length ? <ul className="feedback-inbox">{inbox.entries.map(item => <li key={item.id}>
            <strong>{item.category}</strong> · <time dateTime={item.receivedAt}>{dateFormat.format(new Date(item.receivedAt))}</time>
            <p>{item.message}</p>
          </li>)}</ul> : <p>이 페이지에 접수된 의견이 없습니다.</p>}
        <nav className="actions" aria-label="접수함 페이지 이동">
          {pageNumber > 1 && <Link href={`/feedback/admin/?page=${pageNumber - 1}`}>이전 페이지</Link>}
          {inbox?.more && <Link href={`/feedback/admin/?page=${pageNumber + 1}`}>다음 페이지</Link>}
        </nav>
      </>}
    </section>
    <Link href="/feedback/">의견 보내기로 돌아가기</Link>
  </main>;
}
