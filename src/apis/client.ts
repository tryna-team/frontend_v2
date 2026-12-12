import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { getAuthState } from '@/stores/authStore';
import { getDeviceId } from '@/utils/deviceId';

import { normalizeApiError, isRefreshTokenInvalid } from './error';
import type { ApiResponse } from './types';
import type { ReissueRequest, ReissueResponseData } from './authType';

// # 상수 영역
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const TIMEOUT = 10000;
const REFRESH_ENDPOINT = '/api/v1/auth-sessions/refresh';

if (!BASE_URL) {
  throw new Error('EXPO_PUBLIC_API_BASE_URL 환경변수가 설정되지 않았습니다.');
}

// # 타입 영역
type RetryRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

// # Axios 인스턴스
// 토큰 갱신 전용 인스턴스 (인터셉터 미적용)
const rawAxios = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    Accept: 'application/json',
  },
});

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    Accept: 'application/json',
  },
});

// # 토큰 갱신 상태
let refreshPromise: Promise<string> | null = null;

// # 토큰 갱신 요청 (A108)
async function requestTokenRefresh(): Promise<string> {
  const { refreshToken } = getAuthState();

  if (!refreshToken) {
    throw new Error('Refresh Token이 존재하지 않습니다.');
  }

  const request: ReissueRequest = {
    refreshToken,
    deviceId: await getDeviceId(),
  };

  const response = await rawAxios.post<ApiResponse<ReissueResponseData>>(REFRESH_ENDPOINT, request);

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '토큰 갱신에 실패했습니다.');
  }

  // 갱신 중 인증 정보가 변경된 경우 이전 세션의 토큰을 저장하지 않는다.
  if (getAuthState().refreshToken !== refreshToken) {
    throw new Error('토큰 갱신 중 인증 정보가 변경되었습니다.');
  }

  const tokens = response.data.data;

  getAuthState().setTokens(tokens);

  return tokens.accessToken;
}

// # 토큰 갱신 (Single Flight)
export function reissueTokens(): Promise<string> {
  refreshPromise ??= requestTokenRefresh()
    .catch((error: unknown) => {
      throw normalizeApiError(error);
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// # 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    const { accessToken } = getAuthState();

    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`);
    } else {
      config.headers.delete('Authorization');
    }

    return config;
  },
  (error) => Promise.reject(normalizeApiError(error)),
);

// # 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError<ApiResponse<null>>) => {
    const originalRequest = error.config as RetryRequestConfig | undefined;

    const status = error.response?.status;

    // 401이 아니거나 이미 재시도한 요청은 기존 에러 처리
    if (status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(normalizeApiError(error));
    }

    // 토큰 갱신 요청 자체는 재시도 대상에서 제외
    if (originalRequest.url === REFRESH_ENDPOINT) {
      return Promise.reject(normalizeApiError(error));
    }

    const { accessToken, refreshToken } = getAuthState();

    // 인증 정보가 없는 경우 토큰 갱신을 시도하지 않는다.
    if (!refreshToken) {
      return Promise.reject(normalizeApiError(error));
    }

    originalRequest._retry = true;

    // 기존 토큰으로 요청한 401 응답이 갱신 완료 후 도착한 경우
    const requestAuthorization = originalRequest.headers.get('Authorization');

    if (
      !refreshPromise &&
      accessToken &&
      requestAuthorization &&
      requestAuthorization !== `Bearer ${accessToken}`
    ) {
      return apiClient(originalRequest);
    }

    try {
      await reissueTokens();

      return apiClient(originalRequest);
    } catch (refreshError) {
      const normalizedError = normalizeApiError(refreshError);

      // 갱신 대상 세션이 유지되고 있고 Refresh Token이 유효하지 않은 경우
      if (isRefreshTokenInvalid(normalizedError) && getAuthState().refreshToken === refreshToken) {
        getAuthState().clearAuth();
      }

      return Promise.reject(normalizedError);
    }
  },
);

export default apiClient;
