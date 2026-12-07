export type MouExpiryStatusType = 'EXPIRED' | 'EXPIRING' | 'ACTIVE';

export interface MouExpiryType {
  daysLeft: number;
  status: MouExpiryStatusType;
}

// 만료일까지 남은 날이 이 값 이하면 만료 임박으로 본다
export const MOU_EXPIRY_WARNING_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;
const dateFormatter = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' });

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

// `new Date('YYYY-MM-DD')`는 UTC 자정으로 해석돼 시간대에 따라 하루가 밀리므로 로컬 날짜로 읽는다.
// 형식이 다르거나 없는 날짜(예: 2027-02-30)는 null로 돌려 렌더 중 RangeError를 막는다
const toLocalDate = (value: string) => {
  const match = DATE_PATTERN.exec(value);

  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);

  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};

const toDayNumber = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;

export const getMouExpiry = (
  mouEndDate: string | null,
  today: Date = new Date(),
): MouExpiryType | null => {
  const endDate = mouEndDate ? toLocalDate(mouEndDate) : null;

  if (!endDate) return null;
  const daysLeft = toDayNumber(endDate) - toDayNumber(today);
  const status: MouExpiryStatusType =
    daysLeft < 0 ? 'EXPIRED' : daysLeft <= MOU_EXPIRY_WARNING_DAYS ? 'EXPIRING' : 'ACTIVE';

  return { daysLeft, status };
};

export const formatMouEndDate = (mouEndDate: string) => {
  const endDate = toLocalDate(mouEndDate);

  return endDate ? dateFormatter.format(endDate) : mouEndDate;
};
