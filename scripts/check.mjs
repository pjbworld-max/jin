import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate} from '../lib/records.mjs';

const content = file => JSON.parse(readFileSync(new URL(`../content/${file}`, import.meta.url), 'utf8'));
const catalog = content('catalog.json');
assert.deepEqual(catalog.map(item => item.id), Array.from({length:16}, (_, i) => i + 1));
let fields = 0;
for (const {id, title, research} of catalog) {
  assert.ok(title && research);
  const page = content(`chapter-${id}.json`);
  assert.equal(page.title, title);
  assert.deepEqual(page.sections.map(s => s.id), ['summary','question','observation','lab','appendix','connections','research']);
  for (const section of page.sections) {
    assert.ok(section.blocks.length);
    const rendered = section.blocks.map(b => b.html ?? '').join('\n');
    assert.doesNotMatch(rendered, /<\s*(?:script|iframe|object|embed|img)\b|\s(?:src|href)=["'](?:file:|javascript:|data:)/i);
    for (const topic of section.topics) assert.ok(rendered.includes(`id="${topic.id}"`));
    for (const field of section.blocks.filter(b => b.field)) {
      validate({schema:'safety-notes-next/v1', entries:{[field.field]:'검수'}});
      fields++;
    }
  }
}
assert.ok(fields >= 139);
assert.throws(() => validate({schema:'legacy',entries:{}}));
console.log(`PASS: 16 chapters, seven sections per chapter, ${fields} answer fields and valid backup identifiers`);
