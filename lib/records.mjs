const key = 'safety-notes-next:v1';
export const empty = () => ({schema: 'safety-notes-next/v1', entries: {}});
const validId = /^(ch([1-9]|1[0-6]):[\w:-]+|research:[\w:-]+|assessment:(?:system-v1|draft-(?:legacy|facility|maintenance|site|contractor|drill|general)(?:-custom)?)|case:[0-9a-f]{32}|improvement:(?:safety-v1|scope-(?:legacy|facility|maintenance|site|contractor|drill|general)-(?:[0-9a-f]{4}){1,100})|rewards:fruit-v1)$/;

export function validate(value) {
  if (value?.schema !== 'safety-notes-next/v1' || !value.entries ||
      typeof value.entries !== 'object' || Array.isArray(value.entries)) {
    throw new Error('이 앱에서 만든 백업 파일을 선택하세요.');
  }
  const entries = Object.entries(value.entries);
  if (entries.length > 1000 || entries.some(([id, text]) => !validId.test(id) || typeof text !== 'string' || text.length > 50000)) {
    throw new Error('백업에 지원하지 않는 기록이 있습니다.');
  }
  return {schema: value.schema, entries: Object.fromEntries(entries)};
}

export function readRecords() {
  try { return validate(JSON.parse(localStorage.getItem(key))); }
  catch { return empty(); }
}
export function writeRecords(value) { localStorage.setItem(key, JSON.stringify(validate(value))); }
export function saveRecord(id, text, updateEntries) {
  const data = readRecords();
  if (text.trim()) data.entries[id] = text;
  else delete data.entries[id];
  const result = updateEntries?.(data.entries);
  writeRecords(data);
  return result;
}
