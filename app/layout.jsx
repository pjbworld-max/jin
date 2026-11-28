import Link from 'next/link';
import './style.css';

export const metadata = {title: '안전나침반', description: '일터 안전 자가진단, 개선 체크리스트, 재진단'};

export default function Layout({ children }) {
  return <html lang="ko"><body><header className="bar">
    <Link href="/" className="brand">안전나침반</Link>
    <nav aria-label="주 메뉴"><Link href="/assessment/">자가진단</Link><Link href="/improvement/">개선 체크리스트</Link><Link href="/workspace/">개선과제</Link><Link href="/library/">자료실</Link><Link href="/dashboard/">내 기록</Link><Link href="/research/">연구실</Link><Link href="/safety-news/">안전소식·사례</Link></nav>
  </header>{children}</body></html>;
}
