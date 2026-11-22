import { useQuery } from '@tanstack/react-query';

import { getEventDetail } from '@/apis/event';
import { queryKeys } from '@/apis/queryKeys';

// # 일정 상세 조회 (B104)
export function useEventDetail(eventId: number | null) {
  return useQuery({
    queryKey: queryKeys.events.detail(eventId ?? 0),
    queryFn: () => getEventDetail(eventId!),
    enabled: eventId !== null && eventId > 0,
  });
}