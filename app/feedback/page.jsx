import Link from 'next/link';
import { connection } from 'next/server';
import { categories, feedbackConfig } from '../../lib/feedback-server.mjs';
import { FeedbackForm } from './forms';

export const metadata = {title:'의견 보내기 · 안전나침반'};

export default async function FeedbackPage() {
  await connection();
  return <main className="shell feedback-page">
    <header className="hero"><p>안전나침반</p><h1>의견 보내기</h1>
      <p>개선할 점, 사용 중 불편했던 점, 오류를 관리자에게 알려 주세요.</p></header>
    <section className="paper">
      <h2>사용 의견</h2>
      <p>접수 내용은 관리자 접수함에서 확인합니다. 이름·연락처나 개인 식별이 가능한 내용을 적지 마세요.</p>
      {feedbackConfig() ? <FeedbackForm categories={categories} /> : <p role="status">의견 접수 준비 중입니다.</p>}
    </section>
    <Link href="/feedback/admin/">관리자 접수함</Link>
  </main>;
}
