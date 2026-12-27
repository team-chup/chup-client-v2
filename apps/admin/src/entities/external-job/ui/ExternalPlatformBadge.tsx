import { Badge } from '@chup/ui';

import { EXTERNAL_PLATFORM_META, type ExternalPlatformType } from '../model/types';

interface ExternalPlatformBadgeProps {
  platform: ExternalPlatformType;
}

// 서버에 플랫폼이 추가돼 클라이언트가 모르는 값이 와도 목록이 깨지지 않도록 원문을 보여준다
const ExternalPlatformBadge = ({ platform }: ExternalPlatformBadgeProps) => (
  <Badge variant="outline">
    {(EXTERNAL_PLATFORM_META[platform] as { label: string } | undefined)?.label ?? platform}
  </Badge>
);

export default ExternalPlatformBadge;
