import apiClient from './client';
import type { ApiResponse } from './types';
import type {
  ActionItemStatusUpdateRequest,
  ActionItemStatusUpdateResponse,
  EventActionItemResponse,
  TimedActionItemResponse,
} from './actionItemType';

// # 일정 상세 내 준비/실행 항목 조회 (F103)
// occurrenceDate: 'YYYY-MM-DD'. 반복 일정이면 회차 날짜, 아니면 일정 날짜
export async function getEventActionItems(
  eventId: number,
  occurrenceDate: string,
): Promise<EventActionItemResponse> {
  const response = await apiClient.get<ApiResponse<EventActionItemResponse>>(
    `/api/v1/events/${eventId}/action-items`,
    { params: { occurrenceDate } },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '준비/실행 항목 조회에 실패했습니다.');
  }

  return response.data.data;
}

// # 준비/실행 항목 완료 상태 변경 (E106)
// Event 컴포넌트의 체크 토글에서 쓴다 (selection = actionItemStatus === 'COMPLETED')
export async function updateActionItemStatus(
  actionItemId: number,
  request: ActionItemStatusUpdateRequest,
): Promise<ActionItemStatusUpdateResponse> {
  const response = await apiClient.patch<ApiResponse<ActionItemStatusUpdateResponse>>(
    `/api/v1/action-items/${actionItemId}/status`,
    request,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '준비/실행 항목 상태 변경에 실패했습니다.');
  }

  return response.data.data;
}

// # 캘린더 내 시간형 실행 항목 조회 (F104)
// date: 'YYYY-MM-DD'
export async function getTimedActionItems(
  date: string,
): Promise<TimedActionItemResponse> {
  const response = await apiClient.get<ApiResponse<TimedActionItemResponse>>(
    '/api/v1/calendar/action-items/timed',
    { params: { date } },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '시간형 실행 항목 조회에 실패했습니다.');
  }

  return response.data.data;
}
