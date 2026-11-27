import Link from 'next/link';
import './style.css';

export const metadata = {title: '공공기관 안전관리 스튜디오', description: '안전관리시스템 자가점검, 학습, 연구 설계'};

export default function Layout({ children }) {
  return <html lang="ko"><body><header className="bar">
    <Link href="/" className="brand">안전관리 스튜디오</Link>
    <nav aria-label="주 메뉴"><Link href="/assessment/">안전진단</Link><Link href="/workspace/">개선과제</Link><Link href="/#chapters">학습실</Link><Link href="/dashboard/">기록·백업</Link><Link href="/research/">연구실</Link></nav>
  </header>{children}</body></html>;
}
