import { getAuthState } from '@/stores/authStore';

import { reissueTokens } from './client';
import { getUserStatus, startGuest } from './auth';
import { normalizeApiError, isRefreshTokenInvalid } from './error';
import type { UserStatusResponseData } from './authType';

// # 앱 진입 인증 초기화
export async function resolveAppEntry(): Promise<UserStatusResponseData> {
  const { accessToken, refreshToken } = getAuthState();

  // Access Token은 메모리에만 저장되므로 앱 재실행 시 재발급한다.
  if (!accessToken && refreshToken) {
    try {
      await reissueTokens();
    } catch (error) {
      const normalizedError = normalizeApiError(error);

      // Refresh Token이 유효하지 않은 경우에만 인증 정보를 초기화한다.
      if (isRefreshTokenInvalid(normalizedError)) {
        getAuthState().clearAuth();
      } else {
        throw normalizedError;
      }
    }
  }

  // 사용자 상태 조회 (A101)
  const status = await getUserStatus();

  // 유효한 사용자라면 권한 정보를 저장하고 반환한다.
  if (status.userRole !== 'NONE') {
    getAuthState().setUserRole(status.userRole);

    return status;
  }

  // 기존 인증 정보를 초기화한 후 비회원 인증을 진행한다.
  getAuthState().clearAuth();

  // 비회원 시작 (A102)
  await startGuest();

  // 기존 비회원의 일정 보유 여부 등을 확인하기 위해 상태를 재조회한다.
  return getUserStatus();
}
