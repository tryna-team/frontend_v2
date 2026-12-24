import apiClient from './client';
import type { ApiResponse } from './types';
import type {
  EventCreateRequest,
  EventCreateResponse,
  EventDeleteRequest,
  EventDeleteResponse,
  EventDetailResponse,
  EventSearchResponse,
  EventUpdateRequest,
  EventUpdateResponse,
} from './eventType';

// # 일정 생성 (C104)
export async function createEvent(
  request: EventCreateRequest,
): Promise<EventCreateResponse> {
  const response = await apiClient.post<ApiResponse<EventCreateResponse>>(
    '/api/v1/events',
    request,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '일정 생성에 실패했습니다.');
  }

  return response.data.data;
}

// # 일정 상세 조회 (B104)
export async function getEventDetail(
  eventId: number,
): Promise<EventDetailResponse> {
  const response = await apiClient.get<ApiResponse<EventDetailResponse>>(
    `/api/v1/events/${eventId}`,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '일정 조회에 실패했습니다.');
  }

  return response.data.data;
}

// # 일정 삭제 (C106)\
export async function deleteEvent(
  eventId: number,
  request: EventDeleteRequest
): Promise<EventDeleteResponse> {
  const response = await apiClient.delete<ApiResponse<EventDeleteResponse>>(
    `/api/v1/events/${eventId}`,
    { data: request }
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '일정 삭제에 실패했습니다.');
  }

  return response.data.data;
}

// # 일정 수정 (C107)
export async function updateEvent(
  eventId: number,
  request: EventUpdateRequest
): Promise<EventUpdateResponse> {
  const response = await apiClient.patch<ApiResponse<EventUpdateResponse>>(
    `/api/v1/events/${eventId}`,
    request
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '일정 수정에 실패했습니다.');
  }

  return response.data.data;
}

// # 일정 키워드 검색 (B107)
// keyword는 앞뒤 공백을 지운 값을 넘긴다. 빈 검색어면 서버가 400(B107_EVENT_SEARCH_400)을 준다
// signal: 검색어가 바뀌어 필요 없어진 요청을 TanStack Query가 취소할 때 쓴다
export async function searchEvents(
  keyword: string,
  signal?: AbortSignal,
): Promise<EventSearchResponse> {
  const response = await apiClient.get<ApiResponse<EventSearchResponse>>('/api/v1/events/search', {
    params: { keyword },
    signal,
  });

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '일정 검색에 실패했습니다.');
  }

  return response.data.data;
}
