'use client';

import { useActionState, useState } from 'react';
import { submitFeedback, signInFeedback } from './actions';

export function FeedbackForm({ categories }) {
  const [state, action, pending] = useActionState(submitFeedback, null);
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  if (state?.sent) return <p className="feedback-status" role="status">{state.message}</p>;
  return <form action={action} className="feedback-form">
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
    <button className="diagnosis-primary" disabled={pending}>{pending ? '보내는 중' : '관리자에게 보내기'}</button>
    {state?.message && <p className="feedback-status" role="status">{state.message}</p>}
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
