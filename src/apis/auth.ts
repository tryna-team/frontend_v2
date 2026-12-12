import apiClient, { requestGuestSession } from './client';
import type { ApiResponse } from './types';
import type {
  UserStatusResponseData,
  GuestStartRequest,
  GuestStartResponseData,
} from './authType';

// # 앱 진입 상태 조회 (A101)
export async function getUserStatus(): Promise<UserStatusResponseData> {
  const response = await apiClient.get<ApiResponse<UserStatusResponseData>>(
    '/api/v1/users/status',
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || '사용자 상태 조회에 실패했습니다.',
    );
  }

  return response.data.data;
}

// # 비회원 시작 (A102)
export function startGuest(
  params?: Omit<GuestStartRequest, 'guestId'>,
): Promise<GuestStartResponseData> {
  return requestGuestSession(params);
}