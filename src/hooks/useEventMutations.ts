import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import {
  createEvent,
  updateEvent,
  deleteEvent,
} from '@/apis/event';

import type {
  EventCreateRequest,
  EventUpdateRequest,
  EventDeleteRequest,
} from '@/apis/eventType';

import { queryKeys } from '@/apis/queryKeys';

// # 타입 영역
type UpdateEventVariables = {
  eventId: number;
  request: EventUpdateRequest;
};

type DeleteEventVariables = {
  eventId: number;
  request: EventDeleteRequest;
};

// # 일정 생성 (C104)
export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: EventCreateRequest) =>
      createEvent(request),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.calendars.all,
      });
    },
  });
}

// # 일정 수정 (C107)
export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      request,
    }: UpdateEventVariables) =>
      updateEvent(eventId, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.events.all,
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.calendars.all,
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.actionItems.all,
        }),
      ]);
    },
  });
}

// # 일정 삭제 (C106)
export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eventId,
      request,
    }: DeleteEventVariables) =>
      deleteEvent(eventId, request),

    onSuccess: async (_data, variables) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.events.detail(
          variables.eventId,
        ),
      });

      queryClient.removeQueries({
        queryKey: queryKeys.events.detail(
          variables.eventId,
        ),
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.calendars.all,
      });
    },
  });
}