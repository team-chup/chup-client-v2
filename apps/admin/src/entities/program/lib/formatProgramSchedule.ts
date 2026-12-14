const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
});
const timeFormatter = new Intl.DateTimeFormat('ko-KR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const toDate = (value: string) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const formatDateTime = (date: Date) =>
  `${dateFormatter.format(date)} ${timeFormatter.format(date)}`;

// 같은 날 끝나는 프로그램은 날짜를 한 번만 쓴다. 해석할 수 없는 일시는 렌더가 깨지지 않도록 원문을 보여준다
export const formatProgramSchedule = (startAt: string, endAt: string) => {
  const start = toDate(startAt);
  const end = toDate(endAt);

  if (!start || !end) return `${startAt} ~ ${endAt}`;
  if (isSameDay(start, end)) return `${formatDateTime(start)} ~ ${timeFormatter.format(end)}`;
  return `${formatDateTime(start)} ~ ${formatDateTime(end)}`;
};
