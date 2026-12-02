import assert from 'node:assert/strict';
import {fruitBalance, mergeFruitClaims, recordFruits, rewardsKey} from '../lib/rewards.mjs';
import {feedbackConfig, hasFeedbackSession, makeFeedbackSession, readFeedbackForm, sessionSeconds, validPassword} from '../lib/feedback-server.mjs';
import {readFileSync} from 'node:fs';
import {validate} from '../lib/records.mjs';
import {assess, assessmentDomains, assessmentDraftKey, assessmentKey, assessmentScoreLevel, assessmentTemplates, blankAssessment, decodeAssessment, domains, reportText, restartAssessment, scopeOptions} from '../lib/assessment.mjs';
import {caseKey, caseNeedsFollowUp, caseProgress, caseReport, caseSteps, diagnosisContext, listCases, makeCase, makeFollowUpCase, meetingCase} from '../lib/cases.mjs';
import {fieldMeasure, followUps, followUpVisual, priorityChecks} from '../lib/follow-up.mjs';
import {caseWorkGuide} from '../lib/follow-up-examples.mjs';
import {captureDiagnosis, compareDiagnosisItems, decodeImprovement, emptyImprovement, improvementFor, improvementKey, improvementScopeKey, linkStoredDiagnosis, normalizeChecklistItem, summarizeImprovement, syncCompletedDiagnosis} from '../lib/improvement.mjs';
import {chapterVisuals} from '../content/chapter-visuals.mjs';
import {glossaryForChapter} from '../content/chapter-glossary.mjs';
import {filterSafetyNews, mergeSafetyNews, newsTopics, officialNewsSources, safetyNews} from '../content/safety-news.mjs';
import {loadSafetyNews, newsFeeds, parseSafetyFeed} from '../lib/safety-news-feed.mjs';
import {safetyNewsDate} from '../lib/safety-news-date.mjs';
import {figureId, prepareNotebook} from '../lib/notebook-media.mjs';
import {basisReferences, basisRules, questionBasis} from '../content/assessment-basis.mjs';

const content = file => JSON.parse(readFileSync(new URL(`../content/${file}`, import.meta.url), 'utf8'));

for (const {id:template} of [...assessmentTemplates, {id:''}]) {
  const questions = assessmentDomains({template}).flatMap(domain =>
    domain.items.map((_, index) => questionBasis(template, `${domain.id}-${index}`)));
  assert.equal(questions.length, 18);
  assert.equal(new Set(questions.map(item => item.reason)).size, 18);
  assert.ok(questions.every(({reason,reference}) => reason.length > 15 && Object.hasOwn(basisReferences, reference)));
}
for (const [, , references] of basisRules) {
  assert.ok(references.every(reference => Object.hasOwn(basisReferences, reference)));
}
for (const [chapter, anchor] of Object.values(basisReferences)) {
  const sections = content(`chapter-${chapter}.json`).sections;
  assert.ok(sections.some(section => section.id === anchor
    || section.blocks.some(block => block.html?.includes(`id="${anchor}"`))), `Missing basis anchor ${chapter}#${anchor}`);
}
console.log('PASS: basis references for all 108 questions, existing common form and app rules');
const catalog = content('catalog.json');
const rewardEntries = {};
const rewardToday = new Date('2026-11-28T14:59:00Z');
const rewardTomorrow = new Date('2026-11-28T15:00:00Z');
assert.equal(recordFruits(rewardEntries, [{kind:'diagnosis'},{kind:'feedback'}], rewardToday), 4);
assert.equal(recordFruits(rewardEntries, [{kind:'diagnosis'},{kind:'feedback'}], rewardToday), 0);
assert.equal(recordFruits(rewardEntries, [{kind:'action',ref:'training'},{kind:'check',ref:'training'}], rewardToday), 3);
assert.equal(recordFruits(rewardEntries, [{kind:'action',ref:'training'},{kind:'feedback'}], rewardTomorrow), 1);
assert.equal(fruitBalance(validate({schema:'safety-notes-next/v1',entries:rewardEntries}).entries).count, 8);
assert.equal(mergeFruitClaims(rewardEntries[rewardsKey], rewardEntries[rewardsKey]), rewardEntries[rewardsKey]);
const feedbackTestEnv = {
  UPSTASH_REDIS_REST_URL:'https://test.invalid',
  UPSTASH_REDIS_REST_TOKEN:'test-token',
  FEEDBACK_ADMIN_PASSWORD:'test-only-passphrase-123456789',
};
const feedbackTestConfig = feedbackConfig(feedbackTestEnv);
assert.equal(feedbackConfig({}), null);
assert.equal(feedbackConfig({...feedbackTestEnv,UPSTASH_REDIS_REST_URL:'http://test.invalid'}), null);
assert.equal(validPassword(feedbackTestConfig, 'wrong'), false);
const sessionStarted = Date.parse('2026-11-28T00:00:00Z');
const feedbackTestSession = makeFeedbackSession(feedbackTestConfig, sessionStarted);
assert.ok(hasFeedbackSession(feedbackTestConfig, feedbackTestSession, sessionStarted));
assert.equal(hasFeedbackSession(feedbackTestConfig, feedbackTestSession + 'x', sessionStarted), false);
assert.equal(hasFeedbackSession(feedbackTestConfig, feedbackTestSession, sessionStarted + sessionSeconds * 1000), false);
const feedbackFields = new FormData();
feedbackFields.set('category','오류 신고');
feedbackFields.set('message','검수용으로 작성한 의견입니다.');
assert.equal(readFeedbackForm(feedbackFields)?.category,'오류 신고');
feedbackFields.set('category','invalid');
assert.equal(readFeedbackForm(feedbackFields),null);
assert.deepEqual(catalog.map(item => item.id), Array.from({length:16}, (_, i) => i + 1));
let fields = 0;
for (const {id, title, research} of catalog) {
  assert.ok(title && research);
  const page = content(`chapter-${id}.json`);
  const glossary = glossaryForChapter(id);
  assert.ok(glossary.abbreviations.length && glossary.terms.length);
  const glossaryEntries = [...glossary.abbreviations, ...glossary.terms];
  assert.equal(new Set(glossaryEntries.map(entry => entry.english)).size, glossaryEntries.length);
  for (const {english, korean, meaning, sources} of glossaryEntries) {
    assert.ok(english && korean && meaning);
    for (const [label, url] of sources) {
      assert.ok(label);
      assert.equal(new URL(url).protocol, 'https:');
    }
  }
  assert.equal(page.title, title);
  const figures = chapterVisuals[id];
  assert.ok(figures.length > 0);
  const mediaSections = prepareNotebook(page.sections, figures);
  const mediaHtml = mediaSections.flatMap(section => section.blocks.map(block => block.html ?? '')).join('\n');
  const figureTargets = new Set(figures.filter(item => item.ref).map(item => figureId(item.ref)));
  const tableTargets = mediaSections.flatMap(section => section.tables.map(table => table.id));
  assert.equal(new Set(tableTargets).size, tableTargets.length);
  assert.equal(tableTargets.length, (mediaHtml.match(/<table\b/g) ?? []).length);
  for (const target of tableTargets) assert.ok(mediaHtml.includes(`id="${target}"`));
  for (const match of mediaHtml.matchAll(/href="#(study-(?:figure|table)-[^"]+)"/g)) {
    assert.ok(figureTargets.has(match[1]) || tableTargets.includes(match[1]), `Missing chapter ${id} target ${match[1]}`);
  }
  assert.doesNotMatch(mediaHtml, /<summary>[^<]*(?:원본|원문|이미지)[^<]*<\/summary>\s*<\/details>/);
  if (id === 1) assert.match(mediaHtml, /href="#study-figure-1-9"/);
  if (id === 16) assert.match(mediaHtml, /href="#study-figure-16-3-16-5"/);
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
assert.equal(glossaryForChapter(6).abbreviations.find(({label}) => label === 'DOE').english, 'U.S. Department of Energy');
assert.equal(glossaryForChapter(11).abbreviations.find(({label}) => label === 'DOE').english, 'Design of Experiments');
assert.equal(glossaryForChapter(12).abbreviations.find(({label}) => label === 'JHA').korean, '직무재해분석');
assert.equal(new Set(safetyNews.map(item => item.id)).size, safetyNews.length);
for (const item of safetyNews) {
  assert.ok(newsTopics[item.topic] && catalog.some(chapter => chapter.id === item.chapter));
  assert.ok((item.relatedTopics ?? []).every(topic => newsTopics[topic] && topic !== item.topic));
  assert.ok(item.templates.length && item.templates.every(template => assessmentTemplates.some(({id}) => id === template)));
  assert.ok(item.facts && item.question && item.evidence && item.published);
  assert.ok(!item.occurred || item.occurred <= item.published);
}
for (const {href} of [...safetyNews, ...officialNewsSources]) assert.equal(new URL(href).protocol, 'https:');
assert.equal(filterSafetyNews()[0].id, 'winter-construction-2026');
assert.deepEqual(filterSafetyNews({topic:'fire', template:'drill', query:'연쇄 추돌'}).map(({id}) => id), ['ready-korea-tunnel-2026']);
assert.equal(filterSafetyNews({topic:'training',template:'drill'}).length, 4);
assert.equal(filterSafetyNews({topic:'training',query:'안전한국훈련'}).length, 3);
assert.equal(filterSafetyNews({topic:'disaster', template:'maintenance'}).length, 0);

const newsRss = `<rss><channel><item><title><![CDATA[재난 대응 &amp; 합동훈련]]></title>
<link><![CDATA[https://www.mois.go.kr/news?id=1&year=2026]]></link>
<pubDate>일, 29 11월 2026 00:10:00 KST</pubDate></item>
<item><title>산업재해</title><link>https://example.com/news</link><pubDate>Sun, 29 Nov 2026 01:00:00 GMT</pubDate></item></channel></rss>`;
const parsedNews = parseSafetyFeed(newsRss, newsFeeds[0]);
assert.equal(safetyNewsDate(new Date('2026-11-28T15:00:00Z')), '2026-11-29');
assert.equal(parsedNews.length, 1);
assert.equal(parsedNews[0].published, '2026-11-29');
assert.equal(parsedNews[0].title, '재난 대응 & 합동훈련');
assert.equal(filterSafetyNews({topic:'training', template:'drill', items:mergeSafetyNews(parsedNews)})[0].id, parsedNews[0].id);
const partialFeed = await loadSafetyNews(async url => url === newsFeeds[0].url ? new Response(newsRss) : new Response('', {status:503}));
assert.deepEqual(partialFeed.sources.map(source => source.ok), [true, false]);
assert.deepEqual(partialFeed.items, parsedNews);
assert.throws(() => validate({schema:'legacy',entries:{}}));
const diagnosis = blankAssessment();
assert.deepEqual([0,49,50,69,70,84,85,100].map(score => assessmentScoreLevel(score)?.label),
  ['심각','심각','경계','경계','주의','주의','관심','관심']);
for (const score of [null,undefined,-1,101,NaN,'85']) assert.equal(assessmentScoreLevel(score), null);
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
assert.doesNotMatch(reportText(quickRestored, assess(quickRestored)), /자가진단 개선 단계/);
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
assert.match(reportText(diagnosis, assess(diagnosis)), /자가진단 개선 단계: 관심 \(85~100점\)/);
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
plan.checklist.training = {horizon:'long',status:'active',due:'2027-04-20',milestone:'비상 연락 절차 초안 검토'};
const restoredChecklist = decodeImprovement(JSON.stringify(plan)).checklist;
assert.equal(restoredChecklist.lead.status, 'done');
assert.deepEqual(restoredChecklist.training, {
  horizon:'long',status:'active',due:'2027-04-20',milestone:'비상 연락 절차 초안 검토',evidence:'',effect:'',done:false,
});
assert.equal(normalizeChecklistItem({status:'done',evidence:' '}).status, 'active');
const planBackup = validate({schema:'safety-notes-next/v1',entries:{[improvementKey]:JSON.stringify(plan)}});
const comparison = summarizeImprovement(decodeImprovement(planBackup.entries[improvementKey]));
assert.equal(comparison.baseline, 94);
assert.equal(comparison.recent, 100);
assert.equal(comparison.change, 6);
assert.equal(comparison.achieved, true);
assert.equal(comparison.done, 1);
console.log('PASS: baseline, scope check, follow-up comparison and checklist backup');
const survey = {...blankAssessment(), scope:'시설 정기점검', answers:{'lead-0':'unknown','review-1':'0','training-2':'2'}};
const suggestions = followUps(survey);
assert.deepEqual(suggestions.map(item => [item.id,item.kind]), [['review-1','action'],['lead-0','evidence'],['training-2','evidence']]);
const followUpCase = makeFollowUpCase(id, '2027-01-01T00:00:00Z', survey, suggestions[0]);
assert.equal(caseProgress(followUpCase).status, '조치 진행 중');
followUpCase.actionDone = true;
assert.equal(caseProgress(followUpCase).status, '후속 확인 대기');
Object.assign(followUpCase.values, {verificationEvidence:'점검 기록 비교',outcome:'effective',metric:'기한 내 조치',beforeCount:'3',beforeTotal:'8',afterCount:'6',afterTotal:'8'});
const [reopened] = listCases({[caseKey(id)]:JSON.stringify(followUpCase)});
assert.equal(caseProgress(reopened).status, '효과 확인 완료');
assert.match(caseReport(reopened, '효과성 평가와 개선'), /3\/8건 → 6\/8건/);
assert.equal(fieldMeasure({...reopened.values, afterCount:'9'}).after, null);
const evidenceCase = makeFollowUpCase(id, '2027-01-01T00:00:00Z', survey, suggestions[1]);
assert.equal(evidenceCase.source, 'lead');
console.log('PASS: question-specific follow-up, case stages and observed counts');
const scopedQuestions = assessmentTemplates.flatMap(({id:template,label:scope}) => {
  const open = {...blankAssessment(), template, scope};
  assert.equal(assess(open).size, 18);
  validate({schema:'safety-notes-next/v1', entries:{[assessmentDraftKey(open)]:JSON.stringify(open)}});
  return assessmentDomains(open).flatMap(domain => domain.items.map(item => item.question));
});
assert.equal(new Set(scopedQuestions).size, 108);
const drill = {...blankAssessment(),scope:'비상대응·훈련',template:'drill',answers:{'lead-0':'2'},evidenceChecks:{'lead-0':['one','plan']}};
const decodedDrill = decodeAssessment(JSON.stringify(drill));
assert.deepEqual(decodedDrill.evidenceChecks['lead-0'], ['one']);
assert.equal(assess(decodedDrill).assessed, 1);
assert.match(reportText(decodedDrill, assess(decodedDrill)), /훈련 시나리오에 상황 발생 장소/);
decodedDrill.answers['lead-0'] = '0';
const scopedCase = makeFollowUpCase(id, '2027-01-01T00:00:00Z', decodedDrill, followUps(decodedDrill)[0]);
assert.match(listCases({[caseKey(id)]:JSON.stringify(scopedCase)})[0].context.items[0].question, /^훈련 시나리오/);
const scopedBaseline = {...before, template:'facility'};
assert.throws(() => captureDiagnosis(captureDiagnosis(emptyImprovement(), scopedBaseline), before), /같은 문항 양식/);
console.log('PASS: six distinct assessment forms, scoped evidence, case restore and comparable scoring');
for (const {id:template,label:scope} of assessmentTemplates) {
  const record = {...blankAssessment(), template, scope};
  record.answers = Object.fromEntries(assessmentDomains(record).flatMap(domain =>
    domain.items.map((_,index) => [`${domain.id}-${index}`,'0'])));
  const items = followUps(record);
  assert.equal(items.length, 18);
  for (const {sources, examples, reason, verification, evidence} of items) {
    assert.equal(sources.length, 2);
    assert.ok(examples.scenario && examples.alternative && reason && verification);
    assert.equal(evidence, '');
  }
}
const facilityFollowUp = followUps({...blankAssessment(),template:'facility',answers:{'lead-1':'0'}})[0];
assert.match(facilityFollowUp.examples.scenario, /대체 담당자/);
assert.match(facilityFollowUp.verification, /인계 기록/);
const evidenceOnly = followUps({...blankAssessment(),template:'facility',answers:{'lead-1':'2'}})[0];
assert.equal(evidenceOnly.kind, 'evidence');
assert.match(evidenceOnly.action, /구역별 담당표/);
console.log('PASS: follow-up scenarios, evidence sources and verification for every form');
const facilityCase = makeFollowUpCase(id, '2027-01-01T00:00:00Z',
  {...blankAssessment(),scope:'시설 정기점검',template:'facility'}, facilityFollowUp);
delete facilityCase.values.check; // Cases from before verification guidance was saved.
facilityCase.values.executionNote = '점검 구역과 인계 내용을 확인함.';
const [oldFacilityCase] = listCases({[caseKey(id)]:JSON.stringify(facilityCase)});
const facilityGuide = caseWorkGuide(oldFacilityCase);
assert.match(facilityGuide.steps[0], /구역별 담당표와 대체 근무 인계표/);
assert.match(facilityGuide.result, /별관 2층 점검 시간/);
assert.match(facilityGuide.verify, /다음 교대/);
assert.match(caseReport(oldFacilityCase, '점검 계획과 책임'), /실행 기록: 점검 구역과 인계 내용을 확인함/);
const checkOnly = {...oldFacilityCase, actionDone:true, values:{
  ...oldFacilityCase.values, verificationChecks:['one','one','invalid'], outcome:'effective',
}};
const [restoredCheckOnly] = listCases({[caseKey(id)]:JSON.stringify(checkOnly)});
assert.deepEqual(restoredCheckOnly.values.verificationChecks, ['one']);
assert.equal(caseProgress(restoredCheckOnly).status, '효과 확인 완료');
assert.match(caseReport(restoredCheckOnly, '점검 계획과 책임'), /체크한 후속 근거: 구역별 담당표/);
assert.equal(caseProgress({...restoredCheckOnly, values:{...restoredCheckOnly.values, verificationChecks:[]}}).status, '후속 확인 대기');
assert.match(caseWorkGuide({...facilityCase,kind:'evidence'}).steps[1], /답|기록/);
console.log('PASS: saved action steps, practical examples and legacy case notes');
const partial = {...blankAssessment(), scope:'시설 정기점검', template:'facility',
  answers:{'lead-0':'2','lead-1':'unknown','lead-2':'2','people-0':'0'},evidenceChecks:{'lead-0':['one']}};
const partialResult = assess(partial);
assert.equal(partialResult.scoredOnly, 50);
assert.equal(partialResult.total, null);
assert.equal(partialResult.pending.length, 16);
assert.equal(partialResult.pending.find(item => item.id === 'lead-1').reason, '모르겠어요');
assert.equal(partialResult.pending.find(item => item.id === 'lead-2').reason, '예 · 근거 미입력');
assert.throws(() => captureDiagnosis(emptyImprovement(), partial));
assert.equal(assess(blankAssessment()).scoredOnly, null);
const resetSource = {...partial, date:'2026-11-28', custom:true, evidence:{'lead-0':'기록'}};
const currentDraft = assessmentDraftKey(resetSource);
const otherDraft = assessmentDraftKey({...blankAssessment(), template:'drill'});
const resetEntries = {
  [assessmentKey]:JSON.stringify(resetSource), [currentDraft]:JSON.stringify(resetSource),
  [otherDraft]:'other draft', [improvementKey]:'comparison', [caseKey(id)]:'saved case',
};
const restarted = restartAssessment(resetEntries);
assert.deepEqual(restarted.record, {...blankAssessment(), scope:resetSource.scope, template:resetSource.template, custom:true});
assert.equal(assess(decodeAssessment(restarted.entries[assessmentKey])).assessed, 0);
assert.equal(restarted.entries[currentDraft], undefined);
assert.ok(resetEntries[currentDraft]);
for (const key of [otherDraft, improvementKey, caseKey(id)]) assert.equal(restarted.entries[key], resetEntries[key]);

const drillFirst = {...before, template:'drill', answers:{...before.answers, 'training-0':'0'}};
const drillLater = {...drillFirst, answers:{...drillFirst.answers, 'training-0':'2'},
  evidence:{...drillFirst.evidence, 'training-0':'역할별 수행 관찰표를 확인함'}};
assert.ok(priorityChecks(drillFirst, assess(drillFirst)).some(item => item.id === 'training-0' && item.status === '아니요'));
assert.ok(!priorityChecks(drillLater, assess(drillLater)).some(item => item.id === 'training-0'));
const changedQuestion = compareDiagnosisItems(drillFirst, drillLater).find(item => item.id === 'training-0');
assert.equal(changedQuestion.change, 2);
assert.equal(changedQuestion.afterEvidence, '역할별 수행 관찰표를 확인함');
assert.equal(changedQuestion.needsWork, false);
assert.deepEqual(compareDiagnosisItems(drillFirst, {...drillLater, scope:'다른 범위'}), []);
assert.equal(caseNeedsFollowUp({...followUpCase, actionDone:false}), true);
assert.equal(caseNeedsFollowUp({...followUpCase, actionDone:true, values:{...followUpCase.values, outcome:'partial', verificationEvidence:'추가 확인 필요'}}), true);
assert.equal(caseNeedsFollowUp({...followUpCase, actionDone:true, values:{...followUpCase.values, outcome:'effective', verificationEvidence:'효과 확인'}}), false);
const meeting = meetingCase({...followUpCase, values:{...followUpCase.values, owner:'점검 담당', due:'2026-12-01'}});
assert.equal(meeting.owner, '점검 담당');
assert.equal(meeting.due, '2026-12-01');
for (const {id:area} of domains) {
  const visual = followUpVisual(area);
  if (!visual) continue;
  const [chapter, anchor] = visual;
  const figures = chapterVisuals[chapter];
  const sections = prepareNotebook(content(`chapter-${chapter}.json`).sections, figures);
  assert.ok(figures.some(({ref}) => ref && figureId(ref) === anchor) || sections.some(({tables}) => tables.some(({id}) => id === anchor)));
}
console.log('PASS: priority checks, compared evidence, meeting summaries and study links');

const linkedEntries = {[improvementKey]: JSON.stringify(original)};
const linkedFirst = linkStoredDiagnosis(linkedEntries, before);
assert.ok(linkedFirst.attempt);
assert.equal(improvementFor(linkedEntries, before).recent, null);
assert.equal(syncCompletedDiagnosis(linkedEntries, linkedFirst), false);
const corrected = {...after, attempt:linkedFirst.attempt};
assert.equal(syncCompletedDiagnosis(linkedEntries, corrected), true);
assert.equal(improvementFor(linkedEntries, before).recent, null);
const repeated = {...after, attempt:'f'.repeat(32)};
assert.equal(syncCompletedDiagnosis(linkedEntries, repeated), true);
assert.equal(improvementFor(linkedEntries, before).recent.attempt, repeated.attempt);
assert.equal(summarizeImprovement(improvementFor(linkedEntries, before)).change, 0);
assert.equal(syncCompletedDiagnosis(linkedEntries, {...repeated, answers:{}}), false);
const anotherScope = {...before, scope:'별도 사업소', attempt:'a'.repeat(32)};
syncCompletedDiagnosis(linkedEntries, anotherScope);
assert.equal(improvementFor(linkedEntries, anotherScope).recent, null);
assert.notEqual(improvementScopeKey(anotherScope), improvementScopeKey(before));
assert.equal(improvementFor(linkedEntries, before).recent.attempt, repeated.attempt);
assert.doesNotThrow(() => validate({schema:'safety-notes-next/v1', entries:linkedEntries}));
console.log('PASS: automatically linked diagnosis, same-attempt editing, scoped comparison and backup');
