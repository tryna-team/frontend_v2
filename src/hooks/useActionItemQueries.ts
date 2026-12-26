import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getEventActionItems,
  updateActionItemStatus,
} from '@/apis/actionItem';

import type {
  ActionItemStatusUpdateRequest,
  EventActionItem,
} from '@/apis/actionItemType';

import { queryKeys } from '@/apis/queryKeys';

// # 타입 영역
type UpdateActionItemStatusVariables = {
  actionItemId: number;
  request: ActionItemStatusUpdateRequest;
};

// # 단일 일정의 준비/실행 항목 조회 (F103)
export function useEventActionItems(
  eventId: number | null,
  occurrenceDate: string | null,
) {
  return useQuery({
    queryKey: queryKeys.actionItems.event(
      eventId ?? 0,
      occurrenceDate ?? '',
    ),

    queryFn: () =>
      getEventActionItems(
        eventId!,
        occurrenceDate!,
      ),

    enabled:
      eventId !== null &&
      Number.isSafeInteger(eventId) &&
      eventId > 0 &&
      occurrenceDate !== null &&
      /^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate),
  });
}

// # 여러 일정의 준비/실행 항목 병렬 조회 (F103)
// 데일리처럼 한 날짜의 일정 여러 개를 그릴 때 사용한다.
export function useEventsActionItems(
  eventIds: number[],
  occurrenceDate: string | null,
) {
  const enabled =
    occurrenceDate !== null &&
    /^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate);

  const queries = useQueries({
    queries: eventIds.map((eventId) => ({
      queryKey: queryKeys.actionItems.event(
        eventId,
        occurrenceDate ?? '',
      ),

      queryFn: () =>
        getEventActionItems(
          eventId,
          occurrenceDate!,
        ),

      enabled,
    })),
  });

  // eventId → 항목 목록
  // 아직 못 받았거나 실패한 일정은 제외한다.
  const itemsByEventId: Partial<
    Record<number, EventActionItem[]>
  > = {};

  queries.forEach((query) => {
    if (query.data) {
      itemsByEventId[query.data.eventId] = query.data.items;
    }
  });

  return {
    itemsByEventId,
    isPending: queries.some((query) => query.isPending),
    isError: queries.some((query) => query.isError),
  };
}

// # 준비/실행 항목 완료 상태 변경 (E106)
export function useUpdateActionItemStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      actionItemId,
      request,
    }: UpdateActionItemStatusVariables) =>
      updateActionItemStatus(
        actionItemId,
        request,
      ),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.actionItems.all,
      });
    },
  });
}