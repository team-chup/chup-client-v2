// 외부 플랫폼에서 수집한 주소라 `javascript:` 같은 스킴이 섞여도 링크로 실행되지 않도록 http(s)만 허용한다
export const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);

    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};
