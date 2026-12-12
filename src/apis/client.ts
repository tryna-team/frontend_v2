import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { getAuthState } from '@/stores/authStore';
import { getDeviceId } from '@/utils/deviceId';

import { normalizeApiError } from './error';
import type { ApiResponse } from './types';
import type { ReissueRequest, ReissueResponseData } from './authType';

// # 상수 영역
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const TIMEOUT = 10000;
const REFRESH_ENDPOINT = '/api/v1/auth-sessions/refresh';

if (!BASE_URL) {
  throw new Error('EXPO_PUBLIC_API_BASE_URL 환경변수가 설정되지 않았습니다.');
}

// TODO: 정식 인증 API 연동 이후 임시 Access Token 설정 제거
if (__DEV__) {
  const testAccessToken = process.env.EXPO_PUBLIC_TEST_ACCESS_TOKEN;

  if (testAccessToken) {
    getAuthState().setAccessToken(testAccessToken);
  }
}

// # 타입 영역
type RetryRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

type FailedQueueItem = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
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

// # 토큰 갱신 상태 및 대기 큐
let isRefreshing = false;
let failedQueue: FailedQueueItem[] = [];

// # 대기 중인 요청 처리
function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (token) {
      resolve(token);
    } else {
      reject(error);
    }
  });

  failedQueue = [];
}

// # 토큰 갱신 (A108)
export async function reissueTokens(): Promise<string> {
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

  const tokens = response.data.data;

  getAuthState().setTokens(tokens);

  return tokens.accessToken;
}

// # 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    const { accessToken } = getAuthState();

    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`);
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
      getAuthState().clearAuth();

      return Promise.reject(normalizeApiError(error));
    }

    // 이미 토큰 갱신 중이라면 대기 큐에 추가
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => {
        originalRequest._retry = true;

        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newAccessToken = await reissueTokens();

      processQueue(null, newAccessToken);

      return apiClient(originalRequest);
    } catch (refreshError) {
      const normalizedError = normalizeApiError(refreshError);

      processQueue(normalizedError);
      getAuthState().clearAuth();

      return Promise.reject(normalizedError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default apiClient;
