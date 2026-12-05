export type MouExpiryStatusType = 'EXPIRED' | 'EXPIRING' | 'ACTIVE';

export interface MouExpiryType {
  daysLeft: number;
  status: MouExpiryStatusType;
}

// 만료일까지 남은 날이 이 값 이하면 만료 임박으로 본다
export const MOU_EXPIRY_WARNING_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;
const dateFormatter = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' });

// `new Date('YYYY-MM-DD')`는 UTC 자정으로 해석돼 시간대에 따라 하루가 밀리므로 로컬 날짜로 읽는다
const toLocalDate = (date: string) => {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number);

  return new Date(year, month - 1, day);
};

const toDayNumber = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;

export const getMouExpiry = (
  mouEndDate: string | null,
  today: Date = new Date(),
): MouExpiryType | null => {
  if (!mouEndDate) return null;
  const daysLeft = toDayNumber(toLocalDate(mouEndDate)) - toDayNumber(today);
  const status: MouExpiryStatusType =
    daysLeft < 0 ? 'EXPIRED' : daysLeft <= MOU_EXPIRY_WARNING_DAYS ? 'EXPIRING' : 'ACTIVE';

  return { daysLeft, status };
};

export const formatMouEndDate = (mouEndDate: string) =>
  dateFormatter.format(toLocalDate(mouEndDate));
