'use client';

import { useActionState, useEffect, useState } from 'react';
import { submitFeedback, signInFeedback } from './actions';
import { awardFeedbackFruit, fruitNotice } from '../../lib/rewards.mjs';

const draftKey = 'safety-compass:feedback-draft:v1';

export function FeedbackForm({ categories, canSubmit }) {
  const [state, action, pending] = useActionState(submitFeedback, null);
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [reward, setReward] = useState('');
  const [draftNotice, setDraftNotice] = useState('');
  const [hasDraft, setHasDraft] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (typeof draft?.message !== 'string' || !draft.message.trim()) return;
      setCategory(categories.includes(draft.category) ? draft.category : '');
      setMessage(draft.message.slice(0,1200));
      setHasDraft(true);
      setDraftNotice('이 브라우저에 저장한 초안을 불러왔습니다.');
    } catch { /* A missing or unreadable draft leaves the form empty. */ }
  }, [categories]);
  useEffect(() => {
    if (!state?.sent) return;
    try { localStorage.removeItem(draftKey); }
    catch { setDraftNotice('이 브라우저에 남은 초안을 지우지 못했습니다.'); }
    try {
      const fruit = awardFeedbackFruit();
      if (fruit) setReward(fruitNotice(fruit));
    } catch { setReward('이 브라우저에 안전 열매를 저장하지 못했습니다.'); }
  }, [state?.sent]);
  function saveDraft() {
    try {
      localStorage.setItem(draftKey, JSON.stringify({category, message}));
      setHasDraft(true);
      setDraftNotice('이 브라우저에 초안을 저장했습니다. 관리자에게 전송하려면 접수가 열렸을 때 보내기 버튼을 누르세요.');
    } catch { setDraftNotice('초안을 저장하지 못했습니다. 작성 내용을 복사해 두세요.'); }
  }
  function clearDraft() {
    try {
      localStorage.removeItem(draftKey);
      setHasDraft(false);
      setDraftNotice('저장된 초안을 삭제했습니다.');
    } catch { setDraftNotice('저장된 초안을 삭제하지 못했습니다.'); }
  }
  if (state?.sent) return <p className="feedback-status" role="status">{state.message} {reward && <strong>{reward}</strong>} {draftNotice.includes('지우지 못했습니다') && draftNotice}</p>;
  return <form action={action} className="feedback-form">
    {!canSubmit && <p className="feedback-unavailable">
      <strong>현재 관리자 접수가 열려 있지 않습니다.</strong>
      의견을 작성해 이 브라우저에 임시 저장한 뒤, 접수가 열리면 보내실 수 있습니다.
    </p>}
    <fieldset>
      <legend>어떤 의견인가요?</legend>
      <div className="feedback-choices">{categories.map(name => <label key={name}>
        <input type="radio" name="category" value={name} required checked={category === name}
          onChange={() => setCategory(name)} /> {name}
      </label>)}</div>
    </fieldset>
    <label className="note">의견 내용
      <textarea name="message" rows={5} required minLength={10} maxLength={1200} value={message}
        onChange={event => setMessage(event.target.value)}
        placeholder="어느 화면에서 무엇이 불편했나요? 바라는 점도 함께 적어 주세요." />
    </label>
    <div className="feedback-actions">
      {canSubmit && <button className="diagnosis-primary" disabled={pending}>{pending ? '보내는 중' : '관리자에게 보내기'}</button>}
      <button type="button" disabled={pending || !message.trim()} onClick={saveDraft}>임시 저장</button>
      {hasDraft && <button type="button" disabled={pending} onClick={clearDraft}>저장된 초안 삭제</button>}
    </div>
    {state?.message && <p className="feedback-status" role="status">{state.message}</p>}
    {draftNotice && <p className="feedback-status" role="status">{draftNotice}</p>}
  </form>;
}

export function AdminSignIn() {
  const [state, action, pending] = useActionState(signInFeedback, null);
  return <form action={action} className="feedback-form">
    <label className="note">관리자 암호
      <input type="password" name="password" required maxLength={256} autoComplete="current-password" />
    </label>
    <button className="diagnosis-primary" disabled={pending}>{pending ? '확인 중' : '접수함 열기'}</button>
    {state?.message && <p className="feedback-status" role="status">{state.message}</p>}
  </form>;
}
