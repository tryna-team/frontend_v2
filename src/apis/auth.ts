import apiClient from './client';
import type { ApiResponse } from './types';
import type {
  UserStatusResponseData,
  GuestStartRequest,
  GuestStartResponseData,
} from './authType';

import { getAuthState } from '@/stores/authStore';
import { getDeviceId } from '@/utils/deviceId';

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
export async function startGuest(
  params?: Omit<GuestStartRequest, 'guestId'>,
): Promise<GuestStartResponseData> {
  const deviceId = await getDeviceId();

  const response = await apiClient.post<ApiResponse<GuestStartResponseData>>(
    '/api/v1/guests',
    {
      ...params,
      guestId: deviceId,
    },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || '비회원 인증에 실패했습니다.',
    );
  }

  const data = response.data.data;

  getAuthState().setTokens(data.auth);
  getAuthState().setUser(data.userId, data.userRole);

  return data;
}