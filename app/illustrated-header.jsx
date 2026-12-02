const menuScenes = ['checklist', 'work', 'library', 'records', 'research', 'news', 'feedback'];

function HeaderScene({ theme, chapter }) {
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
  return <div className="header-scene" data-scene={isChapter ? `chapter-${chapter}` : theme} aria-hidden="true">
    <div className={`header-photo${isChapter ? ' header-photo--chapter' : ''}`} style={style} />
  </div>;
}

export default function IllustratedHeader({ theme, chapter, visual, steps, children }) {
  return <header className={`hero illustrated-header ${chapter !== undefined ? 'notebook-hero' : 'menu-hero'}${visual ? ' menu-hero--guide' : ''}`}>
    <div className="illustrated-header-copy">{children}</div>
    {visual ?? <HeaderScene theme={theme} chapter={chapter} />}
    {steps}
  </header>;
}
