import Link from 'next/link';
import './style.css';

export const metadata = {title: '공공기관 안전관리 학습실', description: '1~16장 서브노트, 복습, 실습 및 연구 설계'};

export default function Layout({ children }) {
  return <html lang="ko"><body><header className="bar">
    <Link href="/" className="brand">안전관리 학습실</Link>
    <nav aria-label="주 메뉴"><Link href="/">전체 목차</Link><Link href="/dashboard/">학습 대시보드</Link><Link href="/research/">연구실</Link></nav>
  </header>{children}</body></html>;
}
