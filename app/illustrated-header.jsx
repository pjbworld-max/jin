const menuScenes = ['checklist', 'work', 'library', 'records', 'research', 'news', 'feedback'];

export default function IllustratedHeader({ theme, chapter, children }) {
  const isChapter = chapter !== undefined;
  const tile = isChapter ? (chapter - 1) % 8 : menuScenes.indexOf(theme);
  const columns = isChapter ? 4 : 3;
  const rows = isChapter ? 2 : 3;
  const sheet = isChapter ? (chapter <= 8 ? 'chapters-01-08' : 'chapters-09-16') : 'menus';
  const style = {
    backgroundImage:`url(/hero-scenes/${sheet}.webp)`,
    backgroundSize:`${columns * 100}% ${rows * 100}%`,
    backgroundPosition:`${tile % columns / (columns - 1) * 100}% ${Math.floor(tile / columns) / (rows - 1) * 100}%`,
  };
  return <header className={`hero illustrated-header${isChapter ? ' notebook-hero' : ''}`}>
    <div className="illustrated-header-copy">{children}</div>
    <figure className="header-scene" data-scene={isChapter ? `chapter-${chapter}` : theme}>
      <div className={`header-photo${isChapter ? ' header-photo--chapter' : ''}`} style={style} aria-hidden="true" />
      <figcaption>AI 생성 예시 이미지</figcaption>
    </figure>
  </header>;
}
