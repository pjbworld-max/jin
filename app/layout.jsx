import Link from 'next/link';
import Image from 'next/image';
import universityMark from './assets/donga-university.png';
import programMark from './assets/donga-dadem.png';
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
    <div className="bar-identity">
      <Link href="/" className="brand">
        <Image src="/brand/safety-compass.svg" alt="" width={34} height={34} unoptimized />
        <span>안전나침반</span>
      </Link>
      <a className="bar-affiliation" href="https://dadem.donga.ac.kr/" target="_blank" rel="noopener noreferrer"
        aria-label="동아대학교 대학원 재난관리학과 홈페이지 (새 탭)">
        <span className="bar-affiliation-marks" aria-hidden="true">
          <Image src={universityMark} alt="" sizes="32px" />
          <Image src={programMark} alt="" sizes="32px" />
        </span>
        <span className="bar-affiliation-name"><span>동아대학교 대학원</span><strong>재난관리학과</strong></span>
      </a>
    </div>
    <nav aria-label="주 메뉴"><a href="/assessment/">진단 시작</a><Link href="/improvement/">개선 체크리스트</Link><Link href="/workspace/">개선과제</Link><Link href="/library/">자료실</Link><Link href="/dashboard/">내 기록</Link><Link href="/research/">연구실</Link><Link href="/safety-news/">안전소식·사례</Link></nav>
    <Link href="/feedback/" className="bar-feedback">의견 보내기</Link>
  </header>{children}</body></html>;
}
