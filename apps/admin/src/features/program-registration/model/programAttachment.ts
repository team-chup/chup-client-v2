// 서버(ProgramAttachments)와 같은 기준: 파일당 20MB, PDF·HWP·HWPX·이미지만 허용
export const PROGRAM_ATTACHMENT_MAX_SIZE = 20 * 1024 * 1024;

// 첨부파일이 여러 개면 요청이 최대 100MB라 공용 인스턴스의 10초 timeout으로는 부족하다
export const PROGRAM_UPLOAD_TIMEOUT = 5 * 60 * 1000;

const isAllowedType = ({ name, type }: File) => {
  const fileName = name.toLowerCase();

  return (
    fileName.endsWith('.pdf') ||
    type === 'application/pdf' ||
    fileName.endsWith('.hwp') ||
    fileName.endsWith('.hwpx') ||
    type.startsWith('image/')
  );
};

export const validateProgramAttachment = (file: File): string | null => {
  if (!isAllowedType(file)) {
    return `${file.name}: PDF, HWP, HWPX, 이미지 파일만 첨부할 수 있습니다.`;
  }
  if (file.size === 0) return `${file.name}: 빈 파일은 첨부할 수 없습니다.`;
  if (file.size > PROGRAM_ATTACHMENT_MAX_SIZE) {
    return `${file.name}: 파일 크기는 20MB를 초과할 수 없습니다.`;
  }

  return null;
};

// 같은 파일을 다시 골랐는지 판단하고 목록의 React key로도 쓴다
export const getProgramAttachmentKey = ({ name, size, lastModified }: File) =>
  `${name}-${size}-${lastModified}`;

// 이미 고른 파일은 건너뛴다. 남은 개수만큼만 추가하고, 넘쳐서 빠진 파일 수를 함께 돌려줘 화면에서 안내할 수 있게 한다
export const addProgramAttachments = (
  currentFiles: File[],
  newFiles: File[],
  availableCount: number,
) => {
  const files = [
    ...new Map(
      [...currentFiles, ...newFiles].map((file) => [getProgramAttachmentKey(file), file]),
    ).values(),
  ];

  return {
    attachments: files.slice(0, availableCount),
    excludedCount: Math.max(0, files.length - availableCount),
  };
};
