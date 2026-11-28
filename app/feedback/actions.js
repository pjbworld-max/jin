'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { allowFeedbackRequest, feedbackConfig, feedbackCookie, makeFeedbackSession, readFeedbackForm,
  saveFeedback, sessionSeconds, validPassword } from '../../lib/feedback-server.mjs';

async function requestBucket() {
  const requestHeaders = await headers();
  return requestHeaders.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'local-or-unknown';
}

export async function submitFeedback(_previous, formData) {
  const config = feedbackConfig();
  if (!config) return { message:'의견 접수 준비 중입니다.' };
  const feedback = readFeedbackForm(formData);
  if (!feedback) return { message:'의견 유형을 고르고 내용을 10~1,200자로 입력하세요.' };
  try {
    if (!await allowFeedbackRequest(config, 'submit', await requestBucket())) {
      return { message:'잠시 후 다시 제출해 주세요.' };
    }
    await saveFeedback(config, feedback);
    return { sent:true, message:'의견이 접수되었습니다.' };
  } catch { return { message:'지금은 의견을 접수할 수 없습니다. 잠시 후 다시 시도해 주세요.' }; }
}

export async function signInFeedback(_previous, formData) {
  const config = feedbackConfig();
  if (!config) return { message:'관리자 접수함 준비 중입니다.' };
  try {
    if (!await allowFeedbackRequest(config, 'login', await requestBucket())) {
      return { message:'로그인 시도가 많습니다. 잠시 후 다시 시도해 주세요.' };
    }
  } catch { return { message:'지금은 접수함을 열 수 없습니다. 잠시 후 다시 시도해 주세요.' }; }
  if (!validPassword(config, formData.get('password'))) return { message:'관리자 암호를 확인하세요.' };
  (await cookies()).set(feedbackCookie, makeFeedbackSession(config), {
    httpOnly:true, secure:process.env.NODE_ENV === 'production', sameSite:'strict', path:'/feedback/admin', maxAge:sessionSeconds,
  });
  redirect('/feedback/admin/');
}

export async function signOutFeedback() {
  (await cookies()).set(feedbackCookie, '', {
    httpOnly:true, secure:process.env.NODE_ENV === 'production', sameSite:'strict', path:'/feedback/admin', maxAge:0,
  });
  redirect('/feedback/admin/');
}
