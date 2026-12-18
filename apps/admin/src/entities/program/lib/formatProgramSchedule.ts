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

// 서버는 진행 시작 일시만 준다. 해석할 수 없는 일시는 렌더가 깨지지 않도록 원문을 보여준다
export const formatProgramSchedule = (startAt: string) => {
  const start = new Date(startAt);

  if (Number.isNaN(start.getTime())) return startAt;
  return `${dateFormatter.format(start)} ${timeFormatter.format(start)}`;
};
