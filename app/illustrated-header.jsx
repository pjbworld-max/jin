const motifs = {
  checklist: { glyph:'', art:'document' },
  work: { glyph:'↗', art:'folder' },
  library: { glyph:'', art:'book' },
  records: { glyph:'↗', art:'chart' },
  research: { glyph:'', art:'document' },
  news: { glyph:'!', art:'document' },
  feedback: { glyph:'', art:'message' },
};

export default function IllustratedHeader({ theme, children }) {
  const {glyph, art} = motifs[theme];
  return <header className="hero illustrated-header">
    <div className="illustrated-header-copy">{children}</div>
    <div className="header-art" data-theme={theme} data-art={art} aria-hidden="true">
      <div className="header-art-orbit" />
      <div className="header-art-shadow" />
      <div className="header-art-object"><i/><i/><i/></div>
      <span className="header-art-accent">{glyph}</span>
    </div>
  </header>;
}
