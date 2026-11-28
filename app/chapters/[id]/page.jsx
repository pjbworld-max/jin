import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import catalog from '../../../content/catalog.json';
import { chapterVisuals } from '../../../content/chapter-visuals.mjs';
import { glossaryForChapter } from '../../../content/chapter-glossary.mjs';
import { prepareNotebook } from '../../../lib/notebook-media.mjs';
import Notebook from '../../notebook';

export function generateStaticParams() { return catalog.map(({ id }) => ({ id: String(id) })); }
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = catalog.find(ch => String(ch.id) === id);
  return { title: item ? `제${id}장 · ${item.title}` : '장별 학습실' };
}

export default async function ChapterPage({ params }) {
  const { id } = await params;
  const item = catalog.find(ch => String(ch.id) === id);
  if (!item) notFound();
  const chapter = JSON.parse(await readFile(join(process.cwd(), 'content', `chapter-${id}.json`), 'utf8'));
  const figures = chapterVisuals[item.id];
  chapter.sections = prepareNotebook(chapter.sections, figures);
  const index = catalog.indexOf(item);
  return <Notebook chapter={chapter} figures={figures} glossary={glossaryForChapter(item.id)}
    previous={catalog[index - 1]} next={catalog[index + 1]} />;
}
