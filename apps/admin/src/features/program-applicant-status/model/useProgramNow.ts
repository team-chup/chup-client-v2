'use client';

import { useEffect, useState } from 'react';

import { getProgramStartTime } from './getApplicantActions';

// 절전에서 깨어났을 때 늦지 않고 setTimeout 최대 지연(약 24.8일)도 넘지 않도록 나누어 기다린다
const MAX_DELAY_MS = 60_000;

// 페이지를 열어 둔 채 프로그램이 시작되면 다시 렌더되도록 시작 시각까지 현재 시각을 갱신한다
export const useProgramNow = (startAt: string) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const startTime = getProgramStartTime(startAt);

    // 이미 시작했거나 해석할 수 없는 일시면 기다리지 않는다
    if (!(now.getTime() < startTime)) return;

    const delay = Math.min(Math.max(startTime - Date.now(), 0), MAX_DELAY_MS);
    const timeoutId = setTimeout(() => setNow(new Date()), delay);

    return () => clearTimeout(timeoutId);
  }, [now, startAt]);

  return now;
};
