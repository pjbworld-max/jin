import Link from 'next/link';
import Image from 'next/image';
import './style.css';

export const metadata = {
  title: '안전나침반',
  description: '일터 안전 자가진단, 개선 체크리스트, 재진단',
  icons: {
    icon: { url: '/brand/safety-compass.svg', type: 'image/svg+xml' },
    apple: { url: '/brand/safety-compass-180.png', sizes: '180x180', type: 'image/png' },
  },
};
export const viewport = { themeColor: '#102b48' };

export default function Layout({ children }) {
  return <html lang="ko"><body><header className="bar">
    <Link href="/" className="brand">
      <Image src="/brand/safety-compass.svg" alt="" width={34} height={34} unoptimized />
      <span>안전나침반</span>
    </Link>
    <nav aria-label="주 메뉴"><Link href="/assessment/">자가진단</Link><Link href="/improvement/">개선 체크리스트</Link><Link href="/workspace/">개선과제</Link><Link href="/library/">자료실</Link><Link href="/dashboard/">내 기록</Link><Link href="/research/">연구실</Link><Link href="/safety-news/">안전소식·사례</Link></nav>
  </header>{children}<footer className="site-footer"><Link href="/feedback/">의견 보내기</Link></footer></body></html>;
}
