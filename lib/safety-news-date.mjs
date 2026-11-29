const koreanDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short' });
const koreanTime = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function safetyNewsDate(date = new Date()) {
  return koreanDate.format(date);
}

export function safetyNewsTime(isoTime) {
  const date = new Date(isoTime);
  return `${safetyNewsDate(date)} ${koreanTime.format(date)}`;
}
