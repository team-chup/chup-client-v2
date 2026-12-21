const scheduleFormatter = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// 서버 일시에는 오프셋이 없어 브라우저 시간대로 읽고 같은 시간대로 보여주므로 벽시계 시각이 유지된다
export const formatProgramStartAt = (startAt: string) => {
  const start = new Date(startAt);

  if (Number.isNaN(start.getTime())) return startAt;
  return scheduleFormatter.format(start);
};

export const formatProgramDDay = (dDay: number) => (dDay <= 0 ? 'D-Day' : `D-${dDay}`);

export const formatRemainingSeats = (remainingSeats: number, capacity: number) =>
  remainingSeats <= 0 ? '정원 마감' : `남은 자리 ${remainingSeats}/${capacity}`;
