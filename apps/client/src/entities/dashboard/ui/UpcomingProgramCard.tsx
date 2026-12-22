import { Badge, Card, CardContent, CardHeader, CardTitle, cn } from '@chup/ui';
import { CalendarClock, UsersRound } from 'lucide-react';

import {
  formatProgramDDay,
  formatProgramStartAt,
  formatRemainingSeats,
} from '../lib/formatUpcomingProgram';
import { PROGRAM_APPLICATION_STATUS_META, type UpcomingProgramType } from '../model/types';

interface UpcomingProgramCardProps {
  data: UpcomingProgramType;
}

const UpcomingProgramCard = ({ data }: UpcomingProgramCardProps) => {
  const isFull = data.remainingSeats <= 0;
  // 계약에 없는 신청 상태가 와도 신청했다는 사실은 보여준다
  const appliedLabel = data.applicationStatus
    ? (PROGRAM_APPLICATION_STATUS_META[data.applicationStatus]?.label ?? '신청함')
    : '신청함';

  return (
    <Card className="justify-between">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
            {formatProgramDDay(data.dDay)}
          </Badge>
          {data.applied && <Badge variant="outline">{appliedLabel}</Badge>}
        </div>
        <CardTitle className="line-clamp-2 leading-snug">{data.title}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-1.5">
          <CalendarClock className="size-4 shrink-0" />
          {formatProgramStartAt(data.startAt)}
        </span>
        <span className={cn('flex items-center gap-1.5', isFull && 'text-destructive')}>
          <UsersRound className="size-4 shrink-0" />
          {formatRemainingSeats(data.remainingSeats, data.capacity)}
        </span>
      </CardContent>
    </Card>
  );
};

export default UpcomingProgramCard;
