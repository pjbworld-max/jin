import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

const inboxKey = 'safety-compass:feedback:v1';
export const sessionSeconds = 30 * 60;
export const feedbackCookie = 'safety_compass_feedback_admin';
export const feedbackPageSize = 30;
export const categories = ['개선 제안', '사용 중 불편', '오류 신고', '기타'];

export function feedbackConfig(env = process.env) {
  const {UPSTASH_REDIS_REST_URL:url, UPSTASH_REDIS_REST_TOKEN:token, FEEDBACK_ADMIN_PASSWORD:password} = env;
  if (!url || !token || !password || password.length < 24 || password.length > 256) return null;
  try {
    const endpoint = new URL(url);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) return null;
    return {url:endpoint.origin, token, password};
  } catch { return null; }
}

function hmac(key, value) {
  return createHmac('sha256', key).update(value).digest('hex');
}

function equal(a, b) {
  const digest = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function validPassword(config, candidate) {
  return typeof candidate === 'string' && candidate.length <= 256 && equal(candidate, config.password);
}

export function makeFeedbackSession(config, now = Date.now()) {
  const payload = `${Math.floor(now / 1000) + sessionSeconds}.${randomUUID()}`;
  return `${payload}.${hmac(config.password, 'feedback-session:' + payload)}`;
}

export function hasFeedbackSession(config, candidate, now = Date.now()) {
  const match = typeof candidate === 'string' && candidate.match(/^(\d{10})\.([a-f0-9-]{36})\.([a-f0-9]{64})$/);
  if (!match) return false;
  const [, expiry, nonce, signature] = match;
  return Number(expiry) > Math.floor(now / 1000) &&
    equal(signature, hmac(config.password, `feedback-session:${expiry}.${nonce}`));
}

async function redis(config, command) {
  const response = await fetch(config.url, {
    method:'POST', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(5000),
    headers:{Authorization:`Bearer ${config.token}`, 'Content-Type':'application/json'},
    body:JSON.stringify(command),
  });
  if (!response.ok) throw new Error('Feedback storage unavailable');
  const data = await response.json();
  if (data.error || !Object.hasOwn(data,'result')) throw new Error('Feedback storage unavailable');
  return data.result;
}

export function readFeedbackForm(formData) {
  const category = formData.get('category');
  const body = formData.get('message');
  if (!categories.includes(category) || typeof body !== 'string' || body.trim().length < 10 || body.length > 1200) return null;
  return {category, message:body.trim()};
}

export async function allowFeedbackRequest(config, kind, identifier) {
  const limits = { submit:[5,600], login:[8,900] };
  const [max, seconds] = limits[kind];
  const key = `safety-compass:feedback-limit:${kind}:${hmac(config.password, String(identifier).slice(0,128))}`;
  const count = await redis(config, ['EVAL',
    "local count=redis.call('INCR',KEYS[1]); if count==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return count",
    1, key, seconds]);
  return count <= max;
}

export async function saveFeedback(config, feedback) {
  const record = { id:randomUUID(), receivedAt:new Date().toISOString(), ...feedback };
  await redis(config, ['LPUSH', inboxKey, JSON.stringify(record)]);
}

export async function listFeedback(config, page) {
  const start = (page - 1) * feedbackPageSize;
  const results = await redis(config, ['LRANGE', inboxKey, start, start + feedbackPageSize]);
  return { entries:results.slice(0, feedbackPageSize).map(item => JSON.parse(item)), more:results.length > feedbackPageSize };
}
