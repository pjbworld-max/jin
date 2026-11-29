import Link from 'next/link';
import IllustratedHeader from '../illustrated-header';
import { connection } from 'next/server';
import { categories, feedbackConfig } from '../../lib/feedback-server.mjs';
import { FeedbackForm } from './forms';

export const metadata = {title:'의견 보내기 · 안전나침반'};

export default async function FeedbackPage() {
  await connection();
  return <main className="shell feedback-page">
    <IllustratedHeader theme="feedback"><p>안전나침반</p><h1>의견 보내기</h1>
      <p>개선할 점, 사용 중 불편했던 점, 오류를 관리자에게 알려 주세요.</p></IllustratedHeader>
    <section className="paper">
      <h2>사용 의견</h2>
      <p className="feedback-help">보낸 의견은 관리자가 확인합니다. 이름이나 연락처는 적지 마세요.</p>
      <FeedbackForm categories={categories} canSubmit={Boolean(feedbackConfig())} />
    </section>
    <Link href="/feedback/admin/">관리자 접수함</Link>
  </main>;
}
