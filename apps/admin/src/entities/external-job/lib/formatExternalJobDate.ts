const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

// 날짜(YYYY-MM-DD)와 일시(ISO 8601) 모두 앞의 날짜만 `YYYY.MM.DD`로 보여준다.
// Date로 바꾸지 않아 시간대에 따라 하루가 밀리지 않고, 형식이 다르면 원문을 그대로 보여준다
export const formatExternalJobDate = (value: string) => {
  const match = DATE_PATTERN.exec(value);

  return match ? match.slice(1).join('.') : value;
};

const DATE_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

// 일시(ISO 8601)를 `YYYY.MM.DD HH:mm`으로 보여준다. 형식이 다르면 날짜만 보여준다
export const formatExternalJobDateTime = (value: string) => {
  const match = DATE_TIME_PATTERN.exec(value);

  if (!match) return formatExternalJobDate(value);
  const [year, month, day, hour, minute] = match.slice(1);

  return `${year}.${month}.${day} ${hour}:${minute}`;
};
