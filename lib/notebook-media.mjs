// The inputs are the repository's static chapter HTML, already checked by scripts/check.mjs.
const genericIntro = '<p>그림·표 해설과 교재 번호를 확인할 수 있습니다. 교재 지면 이미지는 개인 학습용 개별 서브노트에서 확인하세요.</p>';
const emptyDetails = /<details\b[^>]*>\s*<summary>([^<]*)<\/summary>\s*<\/details>/g;
const label = html => html.replace(/<[^>]*>/g, '').trim();
const rangeRef = (text, pattern) => text.match(pattern)?.[1]?.replace(/[~–—]/g, '-');
const figureRef = text => rangeRef(text, /^(?:그림|fig\.?|figure)\s*(\d+\.\d+(?:\s*[-~–—]\s*\d+\.\d+)?)/i)?.replace(/\s/g, '');
export const figureId = ref => `study-figure-${ref.replace(/[.–]/g, '-')}`;

export function prepareNotebook(sections, figures) {
  const figureLinks = new Map(figures.filter(item => item.ref)
    .map(item => [item.ref.replace(/–/g, '-'), figureId(item.ref)]));
  const tableLinks = new Map();

  const content = sections.map(section => {
    const tables = [];
    let heading = '';
    const blocks = section.blocks.map(block => {
      if (!block.html) return block;
      const html = block.html.replace(genericIntro, '').replace(
        /<h[234]\b[^>]*>[\s\S]*?<\/h[234]>|<table\b[^>]*>[\s\S]*?<\/table>/g,
        element => {
          if (!element.startsWith('<table')) {
            heading = label(element);
            return element;
          }
          const id = `study-table-${section.id}-${tables.length + 1}`;
          const caption = element.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/)?.[1];
          const title = (caption ? label(caption) : heading || section.title);
          const columns = [...(element.match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/)?.[1] ?? '')
            .matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map(match => label(match[1]));
          const tableRef = rangeRef(title, /^표\s*(\d+\.\d+)(?=\s*[·:]|\s*$)/);
          if (tableRef && !tableLinks.has(tableRef)) tableLinks.set(tableRef, id);
          tables.push({ id, title, columns });
          return `<div class="notebook-table" id="${id}" tabindex="-1">${element}</div>`;
        },
      );
      return { ...block, html };
    });
    return { ...section, blocks, tables };
  });

  return content.map(section => ({
    ...section,
    blocks: section.blocks.map(block => {
      if (!block.html) return block;
      const link = (id, text) => `<a class="notebook-media-link" href="#${id}">${text}</a>`;
      const html = block.html
        .replace(emptyDetails, (element, title) => {
          if (!/원본|원문|이미지/.test(title)) return element;
          const id = figureLinks.get(figureRef(title));
          return id ? `<p>${link(id, `그림 ${figureRef(title)} 도식 보기`)}</p>` : '';
        })
        .replace(/<(h[234]|td)\b([^>]*)>([\s\S]*?)<\/\1>/g, (element, tag, attrs, inner) => {
          const title = label(inner);
          const figure = figureRef(title);
          const table = title.match(/^표\s*(\d+\.\d+)\s*$/)?.[1];
          const tableId = tableLinks.get(table);
          const figureTarget = figureLinks.get(figure);
          if (figureTarget) return `<${tag}${attrs}>${inner} ${link(figureTarget, '도식 보기')}</${tag}>`;
          if (tag === 'td' && tableId) return `<td${attrs}>${inner} ${link(tableId, '표 보기')}</td>`;
          return element;
        });
      return { ...block, html };
    }),
  }));
}
