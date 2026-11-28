import { readRecords, writeRecords } from './records.mjs';

export const rewardsKey = 'rewards:fruit-v1';
export const fruitKinds = {
  diagnosis: {points:3, label:'진단 완료', note:'같은 날 첫 완료'},
  action: {points:2, label:'개선조치 완료', note:'조치마다 한 번'},
  check: {points:1, label:'효과 확인 기록', note:'확인 결과마다 한 번'},
  feedback: {points:1, label:'의견 접수', note:'같은 날 첫 접수'},
};
const refPattern = /^(?:diagnosis|feedback):\d{8}$|^(?:action|check):(?:[a-z]{2,12}|[a-f0-9]{32})$/;
const seoulDay = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});
const rewardDay = now => seoulDay.formatToParts(now).filter(part => part.type !== 'literal').map(part => part.value).join('');

function readClaims(raw) {
  try {
    const claims = JSON.parse(raw);
    return new Set(Array.isArray(claims) ? claims.filter(key => typeof key === 'string' && refPattern.test(key)) : []);
  } catch { return new Set(); }
}

export function additionalFruitClaims(current, incoming) {
  const existing = readClaims(current);
  return [...readClaims(incoming)].filter(claim => !existing.has(claim));
}

export function mergeFruitClaims(current, incoming) {
  return JSON.stringify([...readClaims(current), ...additionalFruitClaims(current, incoming)]);
}

export function recordFruits(entries, activities, now = new Date()) {
  const claims = readClaims(entries[rewardsKey]);
  let total = 0;
  for (const {kind, ref} of activities) {
    const id = `${kind}:${kind === 'diagnosis' || kind === 'feedback' ? rewardDay(now) : ref}`;
    if (!refPattern.test(id) || claims.has(id)) continue;
    claims.add(id);
    total += fruitKinds[kind].points;
  }
  if (total) entries[rewardsKey] = JSON.stringify([...claims]);
  return total;
}

export const fruitNotice = count => count ? `안전 열매 +${count}개` : '';

export function awardFeedbackFruit() {
  const data = readRecords();
  const count = recordFruits(data.entries, [{kind:'feedback'}]);
  if (count) writeRecords(data);
  return count;
}

export function fruitBalance(entries) {
  const totals = Object.fromEntries(Object.keys(fruitKinds).map(kind => [kind, 0]));
  for (const claim of readClaims(entries[rewardsKey])) {
    const kind = claim.split(':')[0];
    totals[kind] += fruitKinds[kind].points;
  }
  return {totals, count:Object.values(totals).reduce((sum, points) => sum + points, 0)};
}
