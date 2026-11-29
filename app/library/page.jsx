import catalog from '../../content/catalog.json';
import LibraryCatalog from './catalog';
import IllustratedHeader from '../illustrated-header';

export const metadata = { title: '안전 학습 자료실 · 안전나침반' };

export default function LibraryPage() {
  return <main className="shell">
    <IllustratedHeader theme="library">
      <p>공공기관 안전관리 개론</p>
      <h1>안전 학습 자료실</h1>
      <p>제1장부터 제16장까지 주제별로 찾고, 핵심 개념에서 복습과 현장 적용으로 이어가세요.</p>
    </IllustratedHeader>
    <LibraryCatalog chapters={catalog} />
  </main>;
}
