import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate} from '../lib/records.mjs';
import {assess, assessmentKey, blankAssessment, decodeAssessment, domains, reportText, scopeOptions} from '../lib/assessment.mjs';
import {caseKey, caseProgress, caseSteps, diagnosisContext, listCases, makeCase} from '../lib/cases.mjs';
import {captureDiagnosis, decodeImprovement, emptyImprovement, improvementKey, summarizeImprovement} from '../lib/improvement.mjs';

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
const diagnosis = blankAssessment();
assert.equal(assess(diagnosis).size, 18);
const assessmentItems = domains.flatMap(domain => domain.items);
for (const {question, check, example, sources} of assessmentItems) {
  assert.ok(question && check && example);
  assert.equal(Object.values(sources).filter(Boolean).length, 2);
}
assert.equal(new Set(assessmentItems.map(({example}) => example)).size, 18);
assert.equal(assess(diagnosis).total, null);
diagnosis.answers['lead-0'] = 'unknown';
diagnosis.answers['lead-1'] = '2';
assert.equal(assess(diagnosis).assessed, 0);
assert.equal(assess(diagnosis).rows[0].missingEvidence, 1);
const quick = blankAssessment();
quick.scope = scopeOptions[0];
quick.answers['training-2'] = '2';
quick.evidenceChecks['training-2'] = ['followup', 'followup', 'unknown-id'];
const quickRestored = decodeAssessment(JSON.stringify(quick));
assert.equal(quickRestored.scope, '시설 정기점검');
assert.deepEqual(quickRestored.evidenceChecks['training-2'], ['followup']);
assert.equal(assess(quickRestored).assessed, 1);
assert.equal(diagnosisContext(quickRestored, 'training').items[2].evidence, '교육 후 실제 작업 수행 관찰');
assert.match(reportText(quickRestored, assess(quickRestored)), /교육 후 실제 작업 수행 관찰/);
quickRestored.evidenceChecks['training-2'] = [];
assert.equal(assess(quickRestored).rows.find(row => row.id === 'training').missingEvidence, 1);
for (const domain of domains) {
  domain.items.forEach((_, i) => {
    diagnosis.answers[`${domain.id}-${i}`] = '2';
    diagnosis.evidence[`${domain.id}-${i}`] = '점검 기록';
  });
}
const backup = validate({schema:'safety-notes-next/v1',entries:{[assessmentKey]:JSON.stringify(diagnosis)}});
assert.equal(assess(decodeAssessment(backup.entries[assessmentKey])).total, 100);
diagnosis.answers['lead-1'] = '0';
assert.equal(assess(diagnosis).rows[0].score, 67);
assert.equal(assess(diagnosis).total, 94);
assert.equal(assess(decodeAssessment('invalid input')).total, null);
console.log(`PASS: 16 chapters, seven sections per chapter, ${fields} answer fields and valid backup identifiers`);
console.log('PASS: diagnosis coverage, evidence, score and backup round trip');
const id = '0123456789abcdef0123456789abcdef';
const task = makeCase(id, 'training', '2027-01-01T00:00:00Z', '검수용 사례', diagnosisContext(diagnosis,'training'));
assert.equal(caseProgress(task).status, '검토 중');
for (const step of caseSteps) {
  const chapter = content(`chapter-${step.chapter}.json`);
  assert.ok(chapter.sections.flatMap(s => s.topics).some(topic => topic.id === step.anchor));
  for (const field of step.fields) {
    if (field.id === 'outcome' || field.id === 'verificationEvidence') continue;
    task.values[field.id] = field.options ? field.options[0][0] : field.type === 'date' ? '2027-01-02' : '확인 기록';
  }
}
assert.equal(caseProgress(task).status, '효과 확인 대기');
task.values.outcome = 'partial';
task.values.verificationEvidence = '후속 관찰 기록';
const copied = validate({schema:'safety-notes-next/v1', entries:{[caseKey(id)]:JSON.stringify(task)}});
const [restored] = listCases(copied.entries);
assert.equal(restored.context.items[0].question, domains.find(({id}) => id === 'training').items[0].question);
assert.equal(restored.context.items[0].evidence, '점검 기록');
assert.equal(caseProgress(restored).status, '추가 조치 필요');
assert.deepEqual(listCases({[caseKey(id)]:'invalid'}), []);
console.log('PASS: case evidence, stage transitions, reference links and backup round trip');
assert.throws(() => captureDiagnosis(emptyImprovement(), blankAssessment()));
const before = {...diagnosis, scope:'시설 점검'};
const original = captureDiagnosis(emptyImprovement(), before);
assert.equal(original.target, 100);
assert.equal(summarizeImprovement(original).rows[0].id, 'lead');
assert.throws(() => captureDiagnosis(original, {...before,scope:'다른 일터'}));
const after = {...before, answers:{...before.answers,'lead-1':'2'}};
const plan = captureDiagnosis(original, after);
plan.checklist.lead = {done:true,evidence:'재점검 기록'};
const planBackup = validate({schema:'safety-notes-next/v1',entries:{[improvementKey]:JSON.stringify(plan)}});
const comparison = summarizeImprovement(decodeImprovement(planBackup.entries[improvementKey]));
assert.equal(comparison.baseline, 94);
assert.equal(comparison.recent, 100);
assert.equal(comparison.change, 6);
assert.equal(comparison.achieved, true);
assert.equal(comparison.done, 1);
console.log('PASS: baseline, scope check, follow-up comparison and checklist backup');
